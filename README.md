# AI FAQ Chatbot (AI version)

## What is included
- React frontend (simple chat UI)
- Node.js backend that uses OpenAI API to answer questions
- Local FAQ fallback (backend/data/faq.json)
- Instructions to add your OpenAI API key in backend/.env

## Setup

### 1) Backend
- Open terminal:
  ```
  cd backend
  npm install
  ```
- Create a `.env` file in the `backend` folder with:
  ```
  OPENAI_API_KEY=sk-REPLACE_WITH_YOUR_KEY
  PORT=5000
  ```
- Start the server:
  ```
  npm start
  ```

### 2) Frontend
  ```
  cd frontend
  npm install
  npm start
  ```

Now open http://localhost:3000 and chat with the bot.

## Notes
- The backend first checks the local `faq.json` for quick answers. If not found, it calls OpenAI.
- This project uses the OpenAI Node SDK. See https://platform.openai.com/docs for SDK docs.
