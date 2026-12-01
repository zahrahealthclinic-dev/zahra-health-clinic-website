# Zahra Health Clinic website

Static HTML, CSS and JavaScript website. HTML pages stay in the project root. Vercel serves extensionless public URLs and redirects legacy `.html` URLs.

## Project layout

- `*.html`: public website pages.
- `css/`: shared styles, responsive navigation, page imagery and chatbot styles.
- `scripts/script.js`: shared website interactions and booking forms.
- `scripts/chatbot/`: chatbot interface, matching engine and generated knowledge.
- `assets/logo/`, `assets/home/`, `assets/pages/`, `assets/doctors/`, `assets/before-after/`: images and icons.
- `scripts/`: website JavaScript, chatbot files and content-generation utilities.
- `tests/`: automated checks.
- `docs/CHATBOT.md`: chatbot maintenance instructions.
- `docs/image-prompts/`: image-generation prompts and editing notes.
- `favicon.ico`, `robots.txt`, `sitemap.xml`: public browser/search assets kept at the root.

## Local preview

Use a Vercel Preview deployment to test navigation and legacy redirects. A basic static file server can open the HTML files directly but does not apply the clean URL routing from `vercel.json`. The site has no build step.

## Refresh chatbot answers and verify

Node.js is needed only for these maintenance commands:

```powershell
node scripts/build-chatbot-data.js
node --test tests/chatbot.test.js
```

The builder writes `scripts/chatbot/chatbot-knowledge.js`. Commit that generated file with content changes. Keep the knowledge, engine and interface scripts in that order in each page. See `docs/CHATBOT.md` for cache-version guidance.
