const express = require('express');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const allowedNames = new Set(
  (process.env.ALLOWED_NAMES || 'ka|katia|katy|andrea')
    .split('|').map(s => s.trim().toLocaleLowerCase('it')).filter(Boolean)
);
const secretMessage = process.env.SECRET_MESSAGE;

app.use(express.json({ limit: '2kb' }));
app.use(express.static(__dirname));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false }));

app.post('/api/check', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim().toLocaleLowerCase('it') : '';
  if (!name) return res.status(400).json({ ok: false, error: 'Prima scrivi il tuo nome.' });
  if (!allowedNames.has(name)) return res.status(403).json({ ok: false, error: 'Questo messaggio non è destinato a te.' });
  if (!secretMessage) return res.status(503).json({ ok: false, error: 'Il messaggio non è ancora configurato.' });
  return res.json({ ok: true, message: secretMessage });
});

app.get('/health', (_req, res) => res.status(200).send('ok'));
app.listen(PORT, () => console.log(`Portale avviato sulla porta ${PORT}`));
