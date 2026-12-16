# Project10k

Static website for **Project10k**, a content studio: digital content, SEO & AIEO, and maintenance & growth. Live address: https://project10k.dev

Plain HTML, CSS and a little JavaScript. No build step and no dependencies.

## Deploying

The site is served by the Cloudflare Worker `project10k` (static assets only, configured in `wrangler.jsonc`). Workers Builds is connected to this repository, so **every push to `main` deploys automatically** with `npx wrangler deploy`. `.assetsignore` keeps repo-only files (README, config) off the site. Missing pages get `404.html`. Old `/halden*` URLs redirect to `commercial-renders.html`.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `services.html` | Services |
| `portfolio.html` | Portfolio (demo sites and content packs, with filters) |
| `about.html` | About |
| `blog.html` | Blog |
| `contact.html` | Contact form |
| `what-is-aieo.html` | Article: What Is AIEO? How to Get Your Brand Cited by AI |
| `seo-vs-aieo-2027.html` | Article: SEO vs. AIEO: Where to Invest Your Content Budget in 2027 |
| `turn-one-event-into-a-month-of-content.html` | Article: How to Turn One Event Into a Month of Content |
| `refresh-old-content.html` | Article: Why Refreshing Old Content Beats Starting From Scratch |
| `future-of-web-ux-2027.html` | Article: The Future of Web UX: Trends That Will Shape 2027 |
| `workflow-content-pack.html` | Content pack: Workflow (client, build-workflow.com) |
| `commercial-renders.html` | Commercial Renders (3D render service; images in `images/renders/`) |
| `thomas-george/` | Thomas George concept site (photoreal renders, floor picker, floor plans, 360° tours). Served at `/thomas-george/`; marked noindex and "not affiliated" |
| `ashford-vale.html`, `ashford-vale-content-pack.html` | Demo: Ashford & Vale CPA |
| `salt-and-ember.html`, `salt-and-ember-content-pack.html` | Demo: Salt & Ember (restaurant) |

`site.js` handles the interactive parts: form thank-you messages, portfolio filters, the restaurant menu tabs and the review carousel.

## SEO and crawlability

- **Every page** has a unique title and description, a canonical URL, Open Graph and Twitter tags with a share image (`og-image.jpg`), and schema.org structured data (Organization, WebSite, WebPage, BreadcrumbList; Service on home and services; Blog on the blog; BlogPosting and FAQPage on articles).
- **`robots.txt`** allows all search engines and explicitly welcomes AI crawlers, including FirecrawlAgent, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and Applebot.
- **`sitemap.xml`** lists all 17 pages.
- **`llms.txt`** is a plain-text guide to the site for AI tools ([llmstxt.org](https://llmstxt.org)); **`llms-full.txt`** has the whole site's text in one file.
- **Markdown copies:** every page has a clean markdown version at the same address plus `.md` (for example `services.html.md`), linked from the page with `rel="alternate"`.

## Before going live

- **Forms:** the contact form posts to `/api/lead` (in `src/worker.js`), which emails each message to leads@project10k.dev through Cloudflare Email Routing (`LEAD_EMAIL` binding; the inbox is the `LEAD_INBOX` dashboard variable). The demo-page forms only show a thank-you message.
- **Placeholders** in square brackets (team names, prices, contact details, city names) and grey picture boxes need real content and images.
- After launch, submit `https://project10k.dev/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- The demo brands (Ashford & Vale, Salt & Ember) are fictional and are labelled as such on every demo page.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
