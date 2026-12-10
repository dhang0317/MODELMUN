const MAX_PAYLOAD_BYTES = 512 * 1024; // 512 KB

async function verifyBearerToken(request) {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  try {
    // Support both Google OAuth2 access_token and ID token (JWT)
    const isJwt = token.split('.').length === 3;
    const endpoint = isJwt
      ? `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token)}`
      : `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(token)}`;
    const res = await fetch(endpoint);
    if (!res.ok) return null;
    const info = await res.json();
    return info.sub || info.user_id || null;
  } catch {
    return null;
  }
}

export async function onRequestGet(context) {
  const { request, env } = context;

  const verifiedUserId = await verifyBearerToken(request);
  if (!verifiedUserId) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!env.MUN_KV) {
    return new Response(JSON.stringify({ error: 'MUN_KV not bound' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  const kvKey = `user_state_${verifiedUserId}`;
  const data = await env.MUN_KV.get(kvKey);
  return new Response(data || 'null', {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
    }
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const verifiedUserId = await verifyBearerToken(request);
  if (!verifiedUserId) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  if (!env.MUN_KV) {
    return new Response(JSON.stringify({ error: 'MUN_KV not bound' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return new Response(JSON.stringify({ error: 'Payload too large' }), {
        status: 413,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const body = JSON.parse(rawText);
    const { payload } = body;

    if (!payload || typeof payload !== 'object') {
      return new Response(JSON.stringify({ error: 'Missing payload' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    await env.MUN_KV.put(`user_state_${verifiedUserId}`, JSON.stringify(payload));

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
