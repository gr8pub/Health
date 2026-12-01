# Testing and contributing

gr8 health is new. So far it has only been tested on made-up exports, so real files from Oura, Garmin and Apple Health may behave differently. Testers are the most useful contribution right now.

## Never share your health data

Please do not post or attach your real export files, or screenshots showing your numbers, in issues, pull requests or anywhere public. Issues here are public. If you do it by mistake, tell us and we will remove it, and you should delete it from anywhere else it was posted.

## How to report a problem

1. Open https://health.gr8.pub, go to Help, then "Test it and tell us what breaks".
2. Press "Prepare a report". It lists the app version, your browser, the messages from your last import and the column names in your files. It never includes your health values.
3. Read it, remove anything personal (a name inside a file name, for example), then paste it into a GitHub issue, or send it by email using the button on that page.

The email address is only shown on the site, after you press the button, to keep it away from automatic scrapers. It is deliberately not written in this repository.

## What makes a good note

- One problem or idea per issue.
- Say which device and export you used, what you did, what you expected and what you saw.
- Ideas are welcome. Say why, so they can be weighed.
- You do not need to be technical.

## How we respond

This is a free, volunteer project. We read everything and aim to reply, but we cannot promise a time. We will say if we cannot reproduce a problem or do not plan a change. Please read the [code of conduct](CODE_OF_CONDUCT.md).

## Code changes

The app is one file, `index.html`, with no libraries and no network requests. Pull requests must keep it that way: no external scripts, fonts, analytics or calls to any server. The page has a strict Content-Security-Policy that blocks outside connections, and changing it needs a clear reason. Wording must describe and never diagnose, and every alert must say what else could explain it. Tests are in `tests/` and use made-up data only.
