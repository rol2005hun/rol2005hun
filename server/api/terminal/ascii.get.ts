export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const text = typeof query.text === 'string' ? query.text.trim() : '';

  if (!text) {
    throw createError({ statusCode: 400, statusMessage: 'Missing text parameter' });
  }

  const response = await fetch(
    `https://asciified.thelicato.io/api/v2/ascii?text=${encodeURIComponent(text)}`
  );

  if (!response.ok) {
    throw createError({ statusCode: response.status, statusMessage: 'Upstream ASCII API error' });
  }

  const raw = await response.text();
  try {
    const parsed = JSON.parse(raw) as { ascii?: string };
    if (parsed && typeof parsed.ascii === 'string') {
      return parsed;
    }
  } catch {
    // Upstream returns plain text ASCII art
  }

  return { ascii: raw };
});
