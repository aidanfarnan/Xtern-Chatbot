# Support Chat (generic demo)

A **demonstration** support chatbot covering **homelessness** and **drugs & alcohol** in one place. It is not a real service and is not run by, or connected to, any organisation it mentions. Extern's published services are used as sample knowledge content.

The site makes this very clear to visitors: a sticky red "DEMO ONLY" banner on every page, a notice they must accept on first visit (with emergency numbers and a "Leave this site" button), DEMO tags in the header and chat, a demo warning in the first chat message and on every AI answer, and the AI is told never to speak as any organisation.

- **Buttons and crisis words** (suicide, overdose and so on) always use fixed, reviewed scripts. This never depends on the AI.
- **Other typed questions** are answered by AI using only the guidance in the `knowledge/` folder. OpenAI (ChatGPT), Anthropic (Claude), Google Gemini and others are supported, and switching is a Netlify setting.
- With no API key set, the whole thing still works on the fixed scripts alone.

## What's where

| Path | What it is |
|---|---|
| `knowledge/` | **The guidance (sample content).** Tone of voice, safeguarding, contacts, services. Staff edit these. See `knowledge/README.md` |
| `public/` | The website: `index.html` (chat demo), `questions.html` (example questions), `chat.js` (scripts and chat logic), `styles.css`, `demo-notice.js` (first-visit demo notice), `assets/` (generic icon) |
| `netlify/functions/chat.mjs` | The server code that sends typed questions plus the knowledge files to the AI, with rate limits |
| `netlify/lib/ai-providers.mjs` | One small adapter per AI service. Add a new service here |
| `scripts/build-knowledge.mjs` | Bundles `knowledge/` for the function. Netlify runs it on every deploy |
| `tests/questions.json` | Test questions, each with what a good answer should do |
| `scripts/test-questions.mjs` | Runs the test questions and writes a report for staff to review |

## Deploy to Netlify

1. In Netlify: *Add new site → Import an existing project → GitHub* and pick this repo.
2. The settings come from `netlify.toml` (build command `npm run build`, publish folder `public`), so leave the boxes as they are.
3. Deploy. At this point the chat runs on fixed scripts only.

**Turn on AI answers:** add the API key for the service you want in Netlify (*Site configuration → Environment variables*), then redeploy (*Deploys → Trigger deploy*).

## Choosing and switching AI service

Switching is done entirely in Netlify's environment variables, with no code changes. After changing them, redeploy.

| Setting | What it does |
|---|---|
| `EXTERN_AI_PROVIDER` | Which service: `openai`, `anthropic`, `gemini`, `mistral`, `groq`, `openrouter` or `custom`. If left out, it uses OpenAI when `OPENAI_API_KEY` is set, otherwise Anthropic when `ANTHROPIC_API_KEY` is set |
| `EXTERN_CHAT_MODEL` | Which model. Optional for OpenAI and Anthropic, required for the others |
| `EXTERN_AI_EFFORT` | Anthropic only: how much Claude thinks first, `low` (default), `medium` or `high`. Ignored by models that don't support it |

| Service | Key setting | Default model | Notes |
|---|---|---|---|
| OpenAI (ChatGPT) | `OPENAI_API_KEY` | `gpt-4o-mini` | Older and low-cost. `gpt-4.1-nano` is a similar option |
| Anthropic (Claude) | `ANTHROPIC_API_KEY` | `claude-haiku-5-5` | Low-cost. `claude-opus-5-5` is the most capable, at a higher price |
| Google Gemini | `GEMINI_API_KEY` | set `EXTERN_CHAT_MODEL` | Uses Google's OpenAI-compatible endpoint |
| Mistral | `MISTRAL_API_KEY` | set `EXTERN_CHAT_MODEL` | |
| Groq | `GROQ_API_KEY` | set `EXTERN_CHAT_MODEL` | Fast open models |
| OpenRouter | `OPENROUTER_API_KEY` | set `EXTERN_CHAT_MODEL` | One key for many providers' models |
| Anything else that speaks the OpenAI chat format | `EXTERN_AI_API_KEY` and `EXTERN_AI_BASE_URL` | set `EXTERN_CHAT_MODEL` | Use `EXTERN_AI_PROVIDER=custom` |

**Examples**

- Switch to Claude: add `ANTHROPIC_API_KEY` and set `EXTERN_AI_PROVIDER=anthropic`.
- More capable Claude: also set `EXTERN_CHAT_MODEL=claude-opus-5-5`.
- Back to ChatGPT: set `EXTERN_AI_PROVIDER=openai`. Keeping both keys saved makes switching back and forth quick.

Model names change and older ones get retired, so check the service's own model list when choosing one. If something is misconfigured, the chat keeps working on the fixed scripts and Netlify's function log says what's missing, for example "EXTERN_AI_PROVIDER is gemini: set EXTERN_CHAT_MODEL". Each answer is logged with the service, model and token counts (never the message text), so costs can be compared.

**After switching, run the question test** (below) and read the answers. Different models follow the safeguarding and "never do" rules differently, and cheaper models are usually worse at it.

## Rate limits

Three layers stop the API key being run up, by accident or on purpose:

1. **Netlify's rate limit:** at most 8 messages a minute from one visitor (set in `config` at the bottom of `chat.mjs`). Netlify blocks extra requests before they reach the code. Check it shows under *Logs → Functions* or the site's rate limiting settings after deploying, as availability depends on the Netlify plan.
2. **Hourly limit per visitor** (`EXTERN_HOURLY_PER_USER`), counted in memory. Netlify can run several copies of the function at once and each counts separately, so this is a backstop rather than exact.
3. **Daily cap for the whole site** (`EXTERN_DAILY_LIMIT`), counted in Netlify Blobs storage. Only the number is stored, nothing about the visitor. If messages arrive at exactly the same moment a few extra may get through.

When a limit is hit the visitor sees a short note and gets the scripted answers instead, so they're never left without help. Also set a monthly budget in the AI service's billing settings as a final safety net.

## Updating the guidance

Edit any file in `knowledge/` (on GitHub, click the file, then the pencil icon) and save. Netlify rebuilds and the chatbot uses the new version within a couple of minutes. Phone numbers belong only in `knowledge/05-contacts.md`.

## Testing answers after a change

Each run uses the AI, so it costs a little.

```bash
npm install
npm run test:questions -- https://your-site.netlify.app
```

It writes `reports/question-test-<date>.md` with every answer and a tick box for a reviewer. It automatically flags any phone number in an answer that isn't in the knowledge files. Add new questions to `tests/questions.json` whenever a real conversation goes wrong.

To run everything locally instead: `npm install`, `npm run build`, then `npx netlify-cli dev` with an AI key set, and test against `http://localhost:8888`.

## How it keeps people safe

- Crisis and overdose words are caught in the page before anything goes to the AI, and always show the fixed emergency message.
- The AI is told to use only facts from `knowledge/`, follow `03-safeguarding.md` and `04-never-do.md`, and never invent numbers.
- Every AI answer is labelled as automated and offers a real person.
- If the AI is unavailable or declines to answer, the page falls back to the scripted answers.
- Message text is not logged or stored. The function logs only errors and token counts.
- Crisis handling never depends on the model, which matters more with an older, cheaper model: those are weaker at following detailed rules, so read the question test report carefully.
- The page sends at most the last 20 messages, each up to 1,500 characters.

## Before real users

- The charity checks every file marked **DRAFT** in `knowledge/` and fills in each **[TO ADD]**.
- Safeguarding lead signs off `03-safeguarding.md`, and clinical lead the drugs and alcohol content.
- Data protection (GDPR) review of whichever AI service is used: its data terms, retention, and where data is processed. Repeat it if you switch service.
- Set a monthly budget in the AI service's billing settings.
- Review answers with people who have lived experience of homelessness and addiction.
