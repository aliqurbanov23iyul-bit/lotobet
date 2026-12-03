export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function response(body, status = 200, headers = {}) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

export function route(method, handle) {
  return {
    async fetch(request) {
      if (request.method !== method) return response({ error: 'method not allowed' }, 405, { Allow: method });
      try {
        return await handle(request);
      } catch (error) {
        if (error instanceof HttpError) return response({ error: error.message }, error.status);
        return response({ error: 'service unavailable' }, 503);
      }
    },
  };
}

export async function readJson(request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'expected JSON');
  }
  if (Number(request.headers.get('content-length')) > 65536) throw new HttpError(413, 'request too large');
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength > 65536) throw new HttpError(413, 'request too large');
  try {
    const payload = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error();
    return { bytes, payload };
  } catch {
    throw new HttpError(400, 'invalid JSON object');
  }
}

export function requireSameOrigin(request) {
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin) throw new HttpError(403, 'origin not allowed');
}

