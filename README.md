# Extern Support Chat (concept mock-up)

A clickable mock-up of a support chatbot for Extern, covering **homelessness** and **drugs & alcohol** in one place.
It's a static site (HTML, CSS, JS) with scripted answers, so there's no server, API key or cost.

- `index.html`: the chat demo, with notes on the design
- `questions.html`: example questions people could ask (each opens in the demo), the triage questions the bot asks, and what it should never do
- `chat.js`: all conversation content lives in `FLOWS` and the keyword routing in `RULES`, so wording is easy to review and edit
- `netlify.toml`: Netlify config with basic security headers
- `assets/`: Extern logo and icon, taken from extern.org

## Branding

Styled to match extern.org: Lato font, navy `#1d2f3d`, purple `#9359a1`, green `#39b54a` and the lime to green gradient `#c8ca00 → #39b54a`.
The Homeless Support Team contact (028 9033 0433, hst@extern.org) is taken from Extern's HST page.

## Deploy to Netlify

**Option A, drag and drop (fastest):** go to https://app.netlify.com/drop and drag this folder in.

**Option B, from GitHub (auto-updates on every push):**
1. In Netlify: *Add new site → Import an existing project → GitHub* and pick this repo.
2. Build command: leave empty. Publish directory: `.`
3. Deploy. Optionally set a custom name under *Site configuration → Change site name*.

## Before showing to real users

- Every phone number must be checked by Extern (they're marked in `chat.js`).
- Yellow placeholders need Extern's own service details (outreach, addiction service, day centres, food).
- Safeguarding and GDPR review of what (if anything) is logged.
- Content review with people who have lived experience of homelessness and addiction.

## Possible next step: AI for free-text questions

Keep the scripted flows and crisis keyword rules as the safety layer, and add a Netlify Function that sends
unmatched questions to an AI model with a strict system prompt limited to Extern's approved information.
The API key would live in Netlify environment variables, never in the page.
