# DasNahata

Our family's home for kids' projects, family builds and ideas to try.

Live at **https://dasnahata.com**.

The landing page is a single static file (`index.html`) with a Projects section linking to each project. The hero photos are placeholders from Unsplash, to be replaced with our own. Every push to `main` deploys to Vercel automatically.

## Edit locally

Open `index.html` in a browser — no build step needed.

## Projects

- **[/spellingbee](https://dasnahata.com/spellingbee)**: Aara's spelling bee practice game (student and moderator modes). Words and definitions are read from pre-recorded clips in `spellingbee/audio/` (AI voice "Heart"), with the browser's voice as a backup.
- **[/bollywood-song-challenge](https://dasnahata.com/bollywood-song-challenge)**: Diwali party game — draw a Hindi word, sing a Bollywood song that includes it. Two-team scoreboard, timer and 200 word prompts, built for phones. Source also lives at [barnandas/bollywood-song-challenge](https://github.com/barnandas/bollywood-song-challenge).
- **Birthday invitation** (`/party/<private code>`): a mobile invitation with RSVPs and a passcode-protected host page. See below.

## Birthday invitation

Server-rendered by `api/party.js`; templates and helpers are in `api/_lib/`. This repo is public, so nothing private is in it:

- `PARTY_CODE` (Vercel environment variable): the private part of the invitation link.
- `PARTY_EVENT` (Vercel environment variable): the party details as JSON. Edits made on the host page override it.
- Replies are stored in the private Vercel Blob store `dasnahata-party`. Preview and production replies are kept apart.
- The host page is at `/party/<private code>/host`. Its passcode can only be created on a preview deployment.
