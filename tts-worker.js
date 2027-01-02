/* Cloudflare Worker: Gemini API key সাইটের কোডে না রেখে টেক্সট-টু-ভয়েস চালানো।
   Worker-এর Settings > Variables and Secrets-এ GEMINI_API_KEY নামে Secret যোগ করুন,
   তারপর nc-config.js-এ ttsUrl:'https://আপনার-worker.workers.dev' বসান। */
const SITES = ['https://newscardpro.blogspot.com'];
const VOICES = ['Charon', 'Orus', 'Puck', 'Kore', 'Aoede', 'Leda'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': SITES.includes(origin) ? origin : SITES[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    const fail = (status) => new Response('{}', { status, headers: cors });
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST' || !SITES.includes(origin)) return fail(403);

    let body;
    try { body = await request.json(); } catch (e) { return fail(400); }
    const text = String(body.text || '');
    if (!text.trim() || text.length > 2400) return fail(400);

    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        model: 'gemini-3.8-flash-tts',
        input: [{ type: 'user_input', content: [{ type: 'text', text,
          annotations: [{ type: 'speech_metadata', style: 'Bangladeshi Bengali, ' + String(body.style || '').slice(0, 80) }] }] }],
        response_format: { type: 'audio' },
        generation_config: { speech_config: [{ voice: VOICES.includes(body.voice) ? body.voice : 'Charon' }] }
      })
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
};
