const MAX_BOARDS = 5;
const MAX_BYTES = 12 * 1024 * 1024;
const TIMEOUT_MS = 12000;
const GREENHOUSE_SCAN_LIMIT = 1000;
const LEVER_SCAN_LIMIT = 100;
const MAX_RESULTS = 20;
const MAX_QUOTE = 280;
const MAX_DESCRIPTION = 32_000;

export const boardPattern = /^(greenhouse|lever):([a-z0-9][a-z0-9_-]{0,79})$/;
const entities = new Map([
  ['amp', '&'], ['lt', '<'], ['gt', '>'], ['quot', '"'], ['apos', "'"],
  ['nbsp', ' '], ['ndash', '–'], ['mdash', '—'], ['rsquo', '’'],
  ['lsquo', '‘'], ['ldquo', '“'], ['rdquo', '”'], ['bull', '•'],
]);

class BoardError extends Error {}

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]{1,8}|#[0-9]{1,8}|[a-z]{2,10});/gi, (entity, value) => {
    value = value.toLowerCase();
    if (!value.startsWith('#')) return entities.get(value) ?? entity;
    const hex = value.startsWith('#x');
    const point = Number.parseInt(value.slice(hex ? 2 : 1), hex ? 16 : 10);
    if (point === 0 || point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) return '\uFFFD';
    return String.fromCodePoint(point);
  });
}

function plainHtml(value) {
  let html = typeof value === 'string' ? value.slice(0, MAX_DESCRIPTION) : '';
  if (!/<\/?[a-z][a-z0-9]*[\s>/]/i.test(html) && /&lt;\/?[a-z][^&]{0,80}&gt;/i.test(html)) {
    html = decodeEntities(html);
  }
  return decodeEntities(html
    .replace(/<!--[\s\S]*?(?:-->|$)/g, '')
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, '')
    .replace(/<\/?(?:p|div|br|li|h[1-6]|tr|section|blockquote)\b[^>]*>/gi, '\n')
    .replace(/<\/?[a-z](?:"[^"]*"|'[^']*'|[^'"<>])*?>/gi, ''));
}

function cleanLine(line) {
  return line.replace(/[\s\p{Cc}]+/gu, ' ').trim();
}

function containsContact(text) {
  return /[\w.%+-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/|(?:\+?\d[\d ().-]{7,}\d)/iu.test(text);
}

function publicText(value) {
  const line = typeof value === 'string' ? cleanLine(value.slice(0, 500)) : '';
  return containsContact(line) ? '' : line;
}

function leverLink(value, path) {
  const url = `https://jobs.lever.co${path}`;
  return value === url ? url : null;
}

export function listing(row, provider, slug) {
  if (row === null || typeof row !== 'object' || !boardPattern.test(`${provider}:${slug}`)) return null;

  if (provider === 'greenhouse') {
    const title = publicText(row.title);
    if (!title || !Number.isSafeInteger(row.id) || row.id <= 0 || typeof row.content !== 'string') return null;
    const url = `https://job-boards.greenhouse.io/${slug}/jobs/${row.id}`;
    return {
      title,
      location: publicText(row.location?.name),
      url,
      applyUrl: url,
      description: plainHtml(row.content),
    };
  }

  const title = publicText(row.text);
  if (!title || typeof row.id !== 'string' || (row.id.length === 0 || row.id.length > 100 || /[^a-z0-9_-]/i.test(row.id))
      || typeof row.descriptionPlain !== 'string') return null;
  const path = `/${slug}/${row.id}`;
  const url = leverLink(row.hostedUrl, path);
  const applyUrl = leverLink(row.applyUrl, `${path}/apply`);
  if (!url || !applyUrl) return null;

  const description = [row.descriptionPlain.slice(0, MAX_DESCRIPTION)];
  if (Array.isArray(row.lists)) {
    for (const list of row.lists.slice(0, 20)) description.push(plainHtml(list?.content));
  }
  if (typeof row.additionalPlain === 'string') description.push(row.additionalPlain.slice(0, MAX_DESCRIPTION));
  return {
    title,
    location: publicText(row.categories?.location),
    url,
    applyUrl,
    description: description.join('\n').slice(0, MAX_DESCRIPTION),
  };
}

function matchListing({ description, ...job }, keywords) {
  const passages = [
    ['title', job.title],
    ...description.split(/\r\n?|\n|(?<=[.!?])[^\S\r\n]+/u)
      .map(line => ['description', cleanLine(line)]),
    ['location', job.location],
  ].filter(([, quote]) => quote && !containsContact(quote));

  if (keywords.length === 0) {
    const [field, quote] = passages.find(([field]) => field === 'description') ?? passages[0] ?? [];
    return { ...job, score: 0, titleHits: 0, quotes: quote ? [{ field, quote: quote.slice(0, MAX_QUOTE) }] : [] };
  }

  const quotes = [];
  let score = 0;
  let titleHits = 0;
  for (const { keyword, pattern } of keywords) {
    for (const [field, passage] of passages) {
      const match = pattern.exec(passage);
      if (!match) continue;
      score++;
      if (field === 'title') titleHits++;
      if (quotes.length < 3) {
        const start = Math.max(0, match.index - 72);
        const end = start === 0 ? MAX_QUOTE : Math.min(passage.length, start + MAX_QUOTE);
        quotes.push({ keyword, field, quote: passage.slice(start, end).trim() });
      }
      break;
    }
  }
  return score ? { ...job, score, titleHits, quotes } : null;
}

async function readJson(response, signal) {
  const contentLength = Number(response.headers.get('content-length'));
  if (contentLength > MAX_BYTES) throw new BoardError('too_large');
  if (!/^application\/json(?:\s*;|$)/i.test(response.headers.get('content-type') ?? '')) {
    throw new BoardError('invalid_response');
  }
  if (!response.body) throw new BoardError('invalid_response');

  const reader = response.body.getReader();
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const parts = [];
  let bytes = 0;
  let complete = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) throw new BoardError('too_large');
      parts.push(decoder.decode(value, { stream: true }));
    }
    complete = true;
    return JSON.parse(parts.join('') + decoder.decode());
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) throw new BoardError('invalid_response');
    throw error;
  } finally {
    signal.removeEventListener('abort', cancel);
    if (!complete) cancel();
    reader.releaseLock();
  }
}

export async function fetchBoard(url, fetchFn = fetch) {
  const greenhouse = /^https:\/\/boards-api\.greenhouse\.io\/v1\/boards\/[a-z0-9][a-z0-9_-]{0,79}\/jobs(?:\?content=true|\/[1-9][0-9]{0,15})$/;
  const lever = /^https:\/\/api\.lever\.co\/v0\/postings\/[a-z0-9][a-z0-9_-]{0,79}(?:\?mode=json&limit=[1-9][0-9]{0,2}|\/[a-zA-Z0-9_-]{1,100}\?mode=json)$/;
  if (typeof url !== 'string' || (greenhouse.exec(url)?.[0] !== url && lever.exec(url)?.[0] !== url)) {
    throw new TypeError('Invalid public board API URL');
  }
  const controller = new AbortController();
  const { signal } = controller;
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new BoardError('timeout');
      reject(error);
      controller.abort(error);
    }, TIMEOUT_MS);
  });

  const request = async () => {
    const response = await fetchFn(url, {
      method: 'GET',
      redirect: 'manual',
      credentials: 'omit',
      headers: { accept: 'application/json' },
      signal,
    });
    try {
      signal.throwIfAborted();
      if (response.redirected || (response.status >= 300 && response.status < 400)) {
        throw new BoardError('redirect');
      }
      if (!response.ok) {
        const error = new BoardError('http_error');
        error.httpStatus = response.status;
        throw error;
      }
      return await readJson(response, signal);
    } finally {
      if (response.body && !response.body.locked) void response.body.cancel().catch(() => {});
    }
  };

  try {
    return await Promise.race([request(), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

async function searchSource({ board, provider, slug }, keywords, fetchFn) {
  const diagnostics = { board, status: 'ok', scanned: 0, skipped: 0, matched: 0, returned: 0, truncated: false };
  const limit = provider === 'greenhouse' ? GREENHOUSE_SCAN_LIMIT : LEVER_SCAN_LIMIT;
  const url = provider === 'greenhouse'
    ? `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`
    : `https://api.lever.co/v0/postings/${slug}?mode=json&limit=${limit + 1}`;
  const matches = [];

  try {
    const payload = await fetchBoard(url, fetchFn);
    const rows = provider === 'greenhouse' ? payload?.jobs : payload;
    if (!Array.isArray(rows)) throw new BoardError('invalid_response');

    diagnostics.truncated = rows.length > limit
      || (provider === 'greenhouse' && Number.isSafeInteger(payload.meta?.total) && payload.meta.total > rows.length);
    for (const row of rows.slice(0, limit)) {
      diagnostics.scanned++;
      const job = listing(row, provider, slug);
      if (!job) {
        diagnostics.skipped++;
        continue;
      }
      const match = matchListing(job, keywords);
      if (match) matches.push({ board, ...match });
    }
    // Many boards repeat the employer pitch across unrelated jobs. A match
    // there is weaker evidence than a phrase in a role-specific passage.
    const occurrences = new Map();
    for (const job of matches) {
      for (const text of new Set(job.quotes.filter(q => q.field === 'description').map(q => q.quote))) {
        occurrences.set(text, (occurrences.get(text) ?? 0) + 1);
      }
    }
    for (const job of matches) {
      job.rank = job.score;
      for (const q of job.quotes) {
        if (q.keyword && q.field === 'description' && (occurrences.get(q.quote) ?? 0) >= Math.max(5, diagnostics.scanned / 3)) {
          q.sharedWording = true;
          job.rank--;
        }
      }
    }
    diagnostics.matched = matches.length;
  } catch (error) {
    diagnostics.status = error instanceof BoardError ? error.message : 'network_error';
    if (error instanceof BoardError && error.httpStatus !== undefined) diagnostics.httpStatus = error.httpStatus;
  }
  return { matches, diagnostics };
}

export async function searchBoards({ boards, keywords = [] }, fetchFn = fetch) {
  if (!Array.isArray(boards) || boards.length > MAX_BOARDS) {
    throw new TypeError('boards must be an array of up to 5 public board identifiers');
  }
  const sources = [];
  const seen = new Set();
  for (const board of boards) {
    const parsed = typeof board === 'string' && boardPattern.exec(board);
    if (!parsed || parsed[0] !== board) throw new TypeError('Invalid public board identifier');
    if (!seen.has(board)) sources.push({ board, provider: parsed[1], slug: parsed[2] });
    seen.add(board);
  }

  if (!Array.isArray(keywords) || keywords.length > 12) {
    throw new TypeError('keywords must be an array of up to 12 strings');
  }
  const phrases = new Map();
  for (const value of keywords) {
    if (typeof value !== 'string' || value.length > 100 || !cleanLine(value)) {
      throw new TypeError('Each keyword must be a nonempty string of up to 100 characters');
    }
    const keyword = cleanLine(value);
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!phrases.has(keyword.toLowerCase())) {
      const pattern = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${escaped}(?![\\p{L}\\p{M}\\p{N}])`, 'iu');
      phrases.set(keyword.toLowerCase(), { keyword, pattern });
    }
  }

  const responses = await Promise.all(sources.map(source => searchSource(source, [...phrases.values()], fetchFn)));
  const diagnostics = responses.map(response => response.diagnostics);
  const byBoard = new Map(diagnostics.map(source => [source.board, source]));
  const candidates = responses.flatMap(({ matches }) => {
    const tieCounts = new Map();
    return matches.map(match => {
      const rank = `${match.rank}:${match.titleHits}`;
      const turn = tieCounts.get(rank) ?? 0;
      tieCounts.set(rank, turn + 1);
      return { ...match, turn };
    });
  });
  const results = candidates
    .sort((a, b) => b.rank - a.rank || b.titleHits - a.titleHits || a.turn - b.turn)
    .slice(0, MAX_RESULTS)
    .map(({ titleHits, turn, rank, ...job }) => job);
  for (const job of results) byBoard.get(job.board).returned++;
  for (const source of diagnostics) source.truncated ||= source.returned < source.matched;
  return { results, diagnostics };
}
