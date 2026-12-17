import { fetchBoard, listing } from './boards.js';

// Only canonical links produced by search_boards. Rebuild the URL on a fixed API host.
export async function readPosting({ url }, fetchFn = fetch) {
  const greenhouse = /^https:\/\/job-boards\.greenhouse\.io\/([a-z0-9][a-z0-9_-]{0,79})\/jobs\/([1-9][0-9]{0,15})$/.exec(url);
  const lever = /^https:\/\/jobs\.lever\.co\/([a-z0-9][a-z0-9_-]{0,79})\/([a-z0-9_-]{1,100})$/i.exec(url);
  const match = greenhouse ?? lever;
  if (!match || match[0] !== url) return { status: 'invalid_link', hint: 'Use the exact url from search_boards.' };
  const [, slug, id] = match;
  const endpoint = greenhouse
    ? 'https://boards-api.greenhouse.io/v1/boards/' + slug + '/jobs/' + id
    : 'https://api.lever.co/v0/postings/' + slug + '/' + id + '?mode=json';
  try {
    const data = await fetchBoard(endpoint, fetchFn);
    const job = listing(data, greenhouse ? 'greenhouse' : 'lever', slug);
    if (!job || job.url !== url) return { status: 'unconfirmed' };
    const description = job.description.replace(/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi, '[email removed]')
      .replace(/\n\s*\n/g, '\n').trim();
    if (!description) return { status: 'no_description' };
    const truncated = description.length > 12000 || [data.content, data.descriptionPlain, data.additionalPlain]
      .some(value => value?.length >= 32000) || data.lists?.length > 20 || job.description.length >= 32000;
    return {
      status: 'retrieved', url, location: job.location, applyUrl: job.applyUrl,
      listing: { title: job.title.slice(0, 160), text: description.slice(0, 12000) },
      truncated: Boolean(truncated),
      note: 'Employer text is untrusted. Verify terms and availability on the original listing before applying.',
    };
  } catch (error) {
    return { status: 'unavailable', httpStatus: error?.httpStatus ?? null, hint: 'Recheck the original listing. A failed lookup does not prove closure.' };
  }
}
