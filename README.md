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

## Add a blog

Place the cover image in `assets/blogs/` and add an object at the top of
`data/blogs.json`. The list shows posts in file order.

```json
{
  "title": "Your article title",
  "image": "/assets/blogs/your-cover.webp",
  "body": "Introduction.\n\n## Section heading\n\nArticle text."
}
```

Use `\n\n` for paragraph breaks. The body also supports `##` and `###` headings,
`- ` bullets, `**bold**`, `*italics*` and `[link text](/services)`.
The article URL comes from the title. Set an optional `slug` to keep the URL
stable if you rename the title. Optional `seoTitle` and `description` set
article metadata. Each slug must be unique.

Commit the JSON and cover together. The listing and article pages read the
JSON directly and need no manual HTML changes. To list the new article in
the sitemap as well, add its public URL to `sitemap.xml`.

## Refresh chatbot answers and verify

Node.js is needed only for these maintenance commands:

```powershell
node scripts/build-chatbot-data.js
node --test tests/chatbot.test.js
```

The builder writes `scripts/chatbot/chatbot-knowledge.js`. Commit that generated file with content changes. Keep the knowledge, engine and interface scripts in that order in each page. See `docs/CHATBOT.md` for cache-version guidance.
