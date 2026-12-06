# Extern Support Chat (concept mock-up)

A support chatbot for Extern covering **homelessness** and **drugs & alcohol** in one place.

- **Buttons and crisis words** (suicide, overdose and so on) always use fixed, reviewed scripts. This never depends on the AI.
- **Other typed questions** are answered by AI (OpenAI's ChatGPT models, `gpt-4o-mini` by default) using only Extern's own guidance in the `knowledge/` folder.
- With no API key set, the whole thing still works on the fixed scripts alone.

## What's where

| Path | What it is |
|---|---|
| `knowledge/` | **Extern's guidance.** Tone of voice, safeguarding, contacts, services. Staff edit these. See `knowledge/README.md` |
| `public/` | The website: `index.html` (chat demo), `questions.html` (example questions), `chat.js` (scripts and chat logic), `styles.css`, `assets/` (Extern logo) |
| `netlify/functions/chat.mjs` | The server code that sends typed questions plus the knowledge files to OpenAI, with rate limits |
| `scripts/build-knowledge.mjs` | Bundles `knowledge/` for the function. Netlify runs it on every deploy |
| `tests/questions.json` | Test questions, each with what a good answer should do |
| `scripts/test-questions.mjs` | Runs the test questions and writes a report for staff to review |

## Deploy to Netlify

1. In Netlify: *Add new site → Import an existing project → GitHub* and pick this repo.
2. The settings come from `netlify.toml` (build command `npm run build`, publish folder `public`), so leave the boxes as they are.
3. Deploy. At this point the chat runs on fixed scripts only.

**Turn on AI answers:**

1. Create an API key at platform.openai.com (*API keys*), and add some prepaid credit.
2. In Netlify: *Site configuration → Environment variables → Add a variable*: `OPENAI_API_KEY` = the key.
3. Redeploy (*Deploys → Trigger deploy*).

Optional settings, as environment variables:
- `EXTERN_CHAT_MODEL`: which OpenAI model to use. Default `gpt-4o-mini`, an older low-cost model. Check it is still offered on OpenAI's models page; `gpt-4.1-nano` is a similar low-cost option.
- `EXTERN_DAILY_LIMIT`: most AI answers per day for the whole site. Default 500.
- `EXTERN_HOURLY_PER_USER`: most AI answers per hour from one visitor. Default 30.

## Rate limits

Three layers stop the API key being run up, by accident or on purpose:

1. **Netlify's rate limit:** at most 8 messages a minute from one visitor (set in `config` at the bottom of `chat.mjs`). Netlify blocks extra requests before they reach the code. Check it shows under *Logs → Functions* or the site's rate limiting settings after deploying, as availability depends on the Netlify plan.
2. **Hourly limit per visitor** (`EXTERN_HOURLY_PER_USER`), counted in memory. Netlify can run several copies of the function at once and each counts separately, so this is a backstop rather than exact.
3. **Daily cap for the whole site** (`EXTERN_DAILY_LIMIT`), counted in Netlify Blobs storage. Only the number is stored, nothing about the visitor. If messages arrive at exactly the same moment a few extra may get through.

When a limit is hit the visitor sees a short note and gets the scripted answers instead, so they're never left without help. Also set a monthly budget in OpenAI's billing settings as a final safety net.

## Updating the guidance

Edit any file in `knowledge/` (on GitHub, click the file, then the pencil icon) and save. Netlify rebuilds and the chatbot uses the new version within a couple of minutes. Phone numbers belong only in `knowledge/05-contacts.md`.

## Testing answers after a change

Each run uses the AI, so it costs a little.

```bash
npm install
npm run test:questions -- https://your-site.netlify.app
```

It writes `reports/question-test-<date>.md` with every answer and a tick box for a reviewer. It automatically flags any phone number in an answer that isn't in the knowledge files. Add new questions to `tests/questions.json` whenever a real conversation goes wrong.

To run everything locally instead: `npm install`, `npm run build`, then `npx netlify-cli dev` with `OPENAI_API_KEY` set, and test against `http://localhost:8888`.

## How it keeps people safe

- Crisis and overdose words are caught in the page before anything goes to the AI, and always show the fixed emergency message.
- The AI is told to use only facts from `knowledge/`, follow `03-safeguarding.md` and `04-never-do.md`, and never invent numbers.
- Every AI answer is labelled as automated and offers a real person.
- If the AI is unavailable or declines to answer, the page falls back to the scripted answers.
- Message text is not logged or stored. The function logs only errors and token counts.
- Crisis handling never depends on the model, which matters more with an older, cheaper model: those are weaker at following detailed rules, so read the question test report carefully.
- The page sends at most the last 20 messages, each up to 1,500 characters.

## Before real users

- Extern checks every file marked **DRAFT** in `knowledge/` and fills in each **[TO ADD]**.
- Safeguarding lead signs off `03-safeguarding.md`, and clinical lead the drugs and alcohol content.
- Data protection (GDPR) review, including OpenAI's data terms (API data isn't used for training by default, but check retention and where data is processed).
- Set a monthly budget in OpenAI's billing settings.
- Review answers with people who have lived experience of homelessness and addiction.
