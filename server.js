import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.warn('Warning: OPENAI_API_KEY is not set. Put your key into a .env file before starting the server.');
}

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(process.cwd(), 'data');
const UNANSWERED = path.join(DATA_DIR, 'unanswered.txt');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UNANSWERED)) fs.writeFileSync(UNANSWERED, '');

// Load FAQ (keyword fallback) so the bot can answer common questions locally too
const FAQ_PATH = path.join(DATA_DIR, 'faq.json');
function loadFaq() {
  try {
    const raw = fs.readFileSync(FAQ_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

// Endpoint for frontend
app.post('/api/chat', async (req, res) => {
  const message = (req.body.message || '').toString().trim();
  if (!message) return res.json({ reply: 'Please send a message.' });

  // First check local FAQ (fast fallback)
  const faq = loadFaq();
  const lower = message.toLowerCase();
  for (const item of faq) {
    if (item.keyword && lower.includes(item.keyword.toLowerCase())) {
      return res.json({ reply: item.answer, source: 'local-faq' });
    }
  }

  // If not found locally, ask OpenAI
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a helpful FAQ assistant. Keep answers short (1-3 sentences) and user-friendly.' },
        { role: 'user', content: message }
      ],
      max_tokens: 250,
      temperature: 0.2
    });

    const text = response.choices && response.choices[0] && response.choices[0].message && response.choices[0].message.content
      ? response.choices[0].message.content.trim()
      : 'Sorry, I could not generate an answer.';

    return res.json({ reply: text, source: 'openai' });
  } catch (err) {
    console.error('OpenAI error:', err?.message || err);
    // save unanswered
    fs.appendFile(UNANSWERED, message + '\n', () => {});
    return res.json({ reply: "Sorry — I couldn't get an answer right now. I've saved your question for review." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
