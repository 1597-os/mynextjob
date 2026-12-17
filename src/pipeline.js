import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync,
  constants,
  fstatSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';

const stages = new Set(['saved', 'applied', 'interview', 'offer', 'closed']);
const fields = new Set(['company', 'role', 'stage', 'note', 'followUp']);
const noFields = new Set();
const recordName = /^[a-f0-9]{64}\.json$/;

function dataDirectory() {
  const directory = process.env.MYNEXTJOB_DATA_DIR;
  if (!directory) throw new Error('Application tracking is disabled. Set MYNEXTJOB_DATA_DIR to enable it.');
  if (!isAbsolute(directory)) throw new Error('MYNEXTJOB_DATA_DIR must be an absolute path.');
  if (typeof process.getuid !== 'function' || !constants.O_NOFOLLOW) {
    throw new Error('Application tracking requires POSIX file permissions and symlink protection.');
  }
  return resolve(directory);
}

function validateArguments(args, allowedKeys) {
  if (!args || typeof args !== 'object'
      || ![Object.prototype, null].includes(Object.getPrototypeOf(args))
      || Reflect.ownKeys(args).some((key) => !allowedKeys.has(key))) {
    throw new TypeError('Invalid application tracker arguments.');
  }
}

function trimmedText(value, field, maxLength) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed || trimmed.length > maxLength) {
    throw new TypeError(`${field} must be nonempty text of at most ${maxLength} characters.`);
  }
  return trimmed;
}

function isIsoDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function applicationFields(args) {
  validateArguments(args, fields);
  const { company, role, stage, note, followUp } = args;
  const application = {
    company: trimmedText(company, 'company', 200),
    role: trimmedText(role, 'role', 200),
    stage,
  };
  if (!stages.has(stage)) throw new TypeError('stage must be saved, applied, interview, offer or closed.');
  if (note !== undefined) application.note = trimmedText(note, 'note', 2000);
  if (followUp !== undefined) {
    if (!isIsoDay(followUp)) throw new TypeError('followUp must be a calendar date in YYYY-MM-DD format.');
    application.followUp = followUp;
  }
  return application;
}

function filename({ company, role }) {
  const key = JSON.stringify([company.toLowerCase(), role.toLowerCase()]);
  return createHash('sha256').update(key).digest('hex') + '.json';
}

function isPrivate(stats) {
  return stats.uid === process.getuid() && (stats.mode & 0o077) === 0;
}

function checkDirectory(directory) {
  let stats;
  try {
    stats = lstatSync(directory, { throwIfNoEntry: false });
  } catch {
    throw new Error('Could not access the application data directory.');
  }
  if (!stats) return false;
  if (!stats.isDirectory() || !isPrivate(stats)) {
    throw new Error('The application data directory must be owned by the current user and private (0700).');
  }
  return true;
}

function readApplication(directory, name) {
  const fd = openSync(join(directory, name), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stats = fstatSync(fd);
    if (!stats.isFile() || !isPrivate(stats)) throw new Error('Invalid application file.');
    const { updatedOn, ...data } = JSON.parse(readFileSync(fd, 'utf8'));
    const application = applicationFields(data);
    if (!isIsoDay(updatedOn) || filename(application) !== name) {
      throw new Error('Invalid application record.');
    }
    return { ...application, updatedOn };
  } finally {
    closeSync(fd);
  }
}

export function trackApplication(args) {
  const directory = dataDirectory();
  const application = { ...applicationFields(args), updatedOn: new Date().toISOString().slice(0, 10) };
  if (!checkDirectory(directory)) {
    try {
      mkdirSync(directory, { recursive: true, mode: 0o700 });
    } catch {
      throw new Error('Could not create the application data directory.');
    }
    if (!checkDirectory(directory)) throw new Error('Could not access the application data directory.');
  }

  const temporary = join(directory, `.${randomUUID()}.tmp`);
  try {
    const fd = openSync(temporary, 'wx', 0o600);
    try {
      try {
        writeFileSync(fd, JSON.stringify(application) + '\n', { flush: true });
      } finally {
        closeSync(fd);
      }
      renameSync(temporary, join(directory, filename(application)));
    } catch (error) {
      unlinkSync(temporary);
      throw error;
    }
  } catch {
    throw new Error('Could not save the application.');
  }
  return application;
}

export function listApplications(args = {}) {
  const directory = dataDirectory();
  validateArguments(args, noFields);
  if (!checkDirectory(directory)) return [];

  try {
    return readdirSync(directory)
      .filter((name) => recordName.test(name))
      .sort()
      .map((name) => readApplication(directory, name))
      .sort((left, right) => right.updatedOn.localeCompare(left.updatedOn)
        || left.company.localeCompare(right.company)
        || left.role.localeCompare(right.role));
  } catch {
    throw new Error('Could not read the application records.');
  }
}
