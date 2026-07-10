export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const body = await req.json();

    // If request contains a URL, use Jina.ai to scrape it
    if (body._fetchUrl) {
      const url = body._fetchUrl;
      delete body._fetchUrl;

      try {
        const jinaUrl = `https://r.jina.ai/${url}`;
        const pageRes = await fetch(jinaUrl, {
          headers: {
            Accept: 'text/plain',
            'X-Return-Format': 'text',
          },
        });
        const text = await pageRes.text();
        const clean = text.slice(0, 8000).trim();

        // Inject scraped text into the message
        const lastMsg = body.messages[body.messages.length - 1];
        if (lastMsg && Array.isArray(lastMsg.content)) {
          const textPart = lastMsg.content.find((p) => p.type === 'text');
          if (textPart) {
            textPart.text = `Contenido de la receta extraído de la web:\n\n${clean}\n\n${textPart.text}`;
          }
        } else if (lastMsg && typeof lastMsg.content === 'string') {
          lastMsg.content = `Contenido de la receta extraído de la web:\n\n${clean}\n\n${lastMsg.content}`;
        }
      } catch (fetchErr) {
        console.error('Jina scraping failed:', fetchErr.message);
        // Continue without scraped content - AI will estimate
      }
    }

    // Call Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
