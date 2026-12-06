# Knowledge for the Extern Support chatbot

Everything in this folder (except this README) is given to the AI with every question.
It answers **only** from these files, in the tone they describe.

## How to edit

1. Open the file on GitHub and click the pencil icon (✏️), or use the editing screen if one has been set up.
2. Write in plain English. Short paragraphs and bullet points work best.
3. Save ("Commit changes"). Netlify republishes the chatbot automatically within a minute or two.

## Rules for writing

- **Phone numbers, emails and hours go in `05-contacts.md` only.** Other files can mention a service by name and the bot will look up the number. That way each number is checked in one place.
- Say who a service is for and who it isn't for (area, age, referral route).
- If something is a hard rule, put it in `04-never-do.md` or `03-safeguarding.md` and write it plainly ("Never…", "Always…").
- Remove anything out of date rather than adding "update:" notes on top.
- After a big change, run the question test (see the main README) and read the answers.

## Files

| File | What it's for |
|---|---|
| `01-about-extern.md` | Who Extern is and what this chat is for |
| `02-tone-of-voice.md` | How the bot should sound |
| `03-safeguarding.md` | What to do when someone may be at risk |
| `04-never-do.md` | Hard rules |
| `05-contacts.md` | Every phone number, email and opening time |
| `services/` | One file per Extern service |
| `topics/` | General guidance on common situations |

Files marked **DRAFT** were written as a starting point and must be checked by Extern staff before launch.
