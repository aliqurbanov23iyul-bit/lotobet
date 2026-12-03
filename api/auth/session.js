import { response, route } from '../../server/bigbang/http.js';
import { sessionGet, sessionPost } from '../../server/platform/session.js';

const get = route('GET', sessionGet);
const post = route('POST', sessionPost);

export default { fetch(request) {
  if (request.method === 'GET') return get.fetch(request);
  if (request.method === 'POST') return post.fetch(request);
  return response({ error: 'method not allowed' }, 405, { Allow: 'GET, POST' });
} };

