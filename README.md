# Extern Support Chat (concept mock-up)

A support chatbot for Extern covering **homelessness** and **drugs & alcohol** in one place.

- **Buttons and crisis words** (suicide, overdose and so on) always use fixed, reviewed scripts. This never depends on the AI.
- **Other typed questions** are answered by AI (Claude) using only Extern's own guidance in the `knowledge/` folder.
- With no API key set, the whole thing still works on the fixed scripts alone.

## What's where

| Path | What it is |
|---|---|
| `knowledge/` | **Extern's guidance.** Tone of voice, safeguarding, contacts, services. Staff edit these. See `knowledge/README.md` |
| `public/` | The website: `index.html` (chat demo), `questions.html` (example questions), `chat.js` (scripts and chat logic), `styles.css`, `assets/` (Extern logo) |
| `netlify/functions/chat.mjs` | The server code that sends typed questions plus the knowledge files to Claude |
| `scripts/build-knowledge.mjs` | Bundles `knowledge/` for the function. Netlify runs it on every deploy |
| `tests/questions.json` | Test questions, each with what a good answer should do |
| `scripts/test-questions.mjs` | Runs the test questions and writes a report for staff to review |

## Deploy to Netlify

1. In Netlify: *Add new site → Import an existing project → GitHub* and pick this repo.
2. The settings come from `netlify.toml` (build command `npm run build`, publish folder `public`), so leave the boxes as they are.
3. Deploy. At this point the chat runs on fixed scripts only.

**Turn on AI answers:**

1. Create an API key in the Claude Console (console.anthropic.com).
2. In Netlify: *Site configuration → Environment variables → Add a variable*: `ANTHROPIC_API_KEY` = the key.
3. Redeploy (*Deploys → Trigger deploy*).

Optional settings, as environment variables:
- `EXTERN_CHAT_MODEL`: which Claude model to use. Default `claude-opus-5-5`.
- `EXTERN_CHAT_EFFORT`: how much the model thinks before answering: `low` (default, fastest), `medium` or `high`.

## Updating the guidance

Edit any file in `knowledge/` (on GitHub, click the file, then the pencil icon) and save. Netlify rebuilds and the chatbot uses the new version within a couple of minutes. Phone numbers belong only in `knowledge/05-contacts.md`.

## Testing answers after a change

Each run uses the AI, so it costs a little.

```bash
npm install
npm run test:questions -- https://your-site.netlify.app
```

It writes `reports/question-test-<date>.md` with every answer and a tick box for a reviewer. It automatically flags any phone number in an answer that isn't in the knowledge files. Add new questions to `tests/questions.json` whenever a real conversation goes wrong.

To run everything locally instead: `npm install`, `npm run build`, then `npx netlify-cli dev` with `ANTHROPIC_API_KEY` set, and test against `http://localhost:8888`.

## How it keeps people safe

- Crisis and overdose words are caught in the page before anything goes to the AI, and always show the fixed emergency message.
- The AI is told to use only facts from `knowledge/`, follow `03-safeguarding.md` and `04-never-do.md`, and never invent numbers.
- Every AI answer is labelled as automated and offers a real person.
- If the AI is unavailable or declines to answer, the page falls back to the scripted answers.
- Message text is not logged. The function logs only errors and token counts.
- The page sends at most the last 20 messages, each up to 1,500 characters.

## Before real users

- Extern checks every file marked **DRAFT** in `knowledge/` and fills in each **[TO ADD]**.
- Safeguarding lead signs off `03-safeguarding.md`, and clinical lead the drugs and alcohol content.
- Data protection (GDPR) review, including the AI provider's data terms.
- Add rate limiting (for example Netlify's rate limiting rules on `/api/chat`) so the API key can't be run up by misuse, and set a monthly spend limit in the Claude Console.
- Review answers with people who have lived experience of homelessness and addiction.
