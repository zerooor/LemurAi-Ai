# LEMUR AI — Telegram Mini App

A mobile-first Telegram Mini App starter built with React and Vite.

## Current state
- Telegram Web App SDK initialization
- Responsive Russian-language interface
- Chat UI with conversation context
- Server-side OpenAI-compatible chat endpoint at `/api/chat`
- Telegram `initData` signature verification on the server

## Deploy with Vercel
1. Import this private GitHub repository into Vercel.
2. Keep the framework preset as **Vite** and deploy.
3. Add these environment variables in Vercel → Project → Settings → Environment Variables:
   - `BOT_TOKEN`: token issued by BotFather (secret; never commit it).
   - `AI_API_KEY`: API key from your AI provider.
   - `AI_MODEL`: exact model identifier supported by that provider.
   - `AI_BASE_URL`: optional OpenAI-compatible API base URL; defaults to `https://api.openai.com/v1`.
4. Redeploy after adding environment variables.
5. In BotFather, configure the Mini App or menu button for `@lemur_ai` using the deployed HTTPS URL.

## Security
- Bot and AI credentials are read only from server environment variables.
- The API verifies Telegram Mini App `initData` before using the AI provider.
- Do not paste bot tokens or API keys into GitHub source files or this chat.

## Not implemented yet
Persistent chat history, user database, rate limiting, agent orchestration, file uploads, image generation, premium payments, and admin dashboard.
