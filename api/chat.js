import crypto from 'node:crypto';

function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) return false;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return false;
  params.delete('hash');
  const checkString = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => `${key}=${value}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calculated = crypto.createHmac('sha256', secret).update(checkString).digest('hex');
  if (calculated.length !== hash.length || !crypto.timingSafeEqual(Buffer.from(calculated), Buffer.from(hash))) return false;
  const authDate = Number(params.get('auth_date') || 0);
  return authDate > 0 && Date.now() / 1000 - authDate < 86400 && Date.now() / 1000 >= authDate;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { message, initData, history = [] } = req.body || {};
  if (typeof message !== 'string' || !message.trim() || message.length > 8000) return res.status(400).json({ error: 'Пустое или слишком длинное сообщение.' });
  if (!process.env.BOT_TOKEN || !verifyTelegramInitData(initData, process.env.BOT_TOKEN)) return res.status(401).json({ error: 'Открой Mini App через Telegram, чтобы продолжить.' });
  if (!process.env.AI_API_KEY || !process.env.AI_MODEL) return res.status(503).json({ error: 'AI-модель ещё не настроена на сервере.' });
  const safeHistory = Array.isArray(history) ? history.slice(-12).filter(x => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string').map(x => ({ role: x.role, content: x.content.slice(0, 8000) })) : [];
  try {
    const base = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const upstream = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.AI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.AI_MODEL, messages: [{ role: 'system', content: 'Ты LEMUR AI — точный, полезный универсальный AI-помощник. Отвечай на языке пользователя. Не выдумывай факты; если не уверен, скажи об этом.' }, ...safeHistory, { role: 'user', content: message.trim() }], temperature: 0.7 })
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(502).json({ error: data.error?.message || 'Ошибка AI-провайдера.' });
    return res.status(200).json({ reply: data.choices?.[0]?.message?.content || 'Не удалось получить ответ.' });
  } catch {
    return res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
  }
}
