/* The 100x brain's old address. The brain now has its own server, built from its repo on every push to main:
     https://100x-brain.fastmcp.app/mcp   (MCP)      https://100x-brain.fastmcp.app/   (plain text for a pasted link)
   Source: github.com/Siddhant-Goswami/100x-brain, server.py. This file only forwards, so anyone set up with the old
   address gets the same, current brain. GET (a pasted link) goes to the plain-text pages, everything else to /mcp. */
const TARGET = 'https://100x-brain.fastmcp.app';
const PASS = ['content-type', 'accept', 'authorization', 'mcp-session-id', 'mcp-protocol-version', 'last-event-id'];

export async function handle(request) {
  const u = new URL(request.url);
  const to = request.method === 'GET' || request.method === 'HEAD' ? TARGET + '/' + u.search : TARGET + '/mcp';
  const headers = {};
  for (const h of PASS) { const v = request.headers.get(h); if (v) headers[h] = v; }
  const init = { method: request.method, headers };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.text();
  try {
    const r = await fetch(to, init);
    const out = new Headers(r.headers);
    for (const h of ['content-encoding', 'content-length', 'transfer-encoding', 'connection']) out.delete(h);
    out.set('access-control-allow-origin', '*');
    out.set('access-control-expose-headers', 'mcp-session-id');
    return new Response(r.body, { status: r.status, headers: out });
  } catch (e) {
    return new Response('The 100x brain moved to ' + TARGET + '/mcp and could not be reached just now. Try that address.', { status: 502 });
  }
}

export const GET = handle, POST = handle, OPTIONS = handle, DELETE = handle, HEAD = handle;
