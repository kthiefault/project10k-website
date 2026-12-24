# Project10k

Static website for **Project10k**, a content studio: digital content, SEO & AIEO, and maintenance & growth. Live address: https://project10k.dev

Plain HTML, CSS and a little JavaScript. No build step and no dependencies.

## Deploying

The site is served by the Cloudflare Worker `project10k` (static assets only, configured in `wrangler.jsonc`). Workers Builds is connected to this repository, so **every push to `main` deploys automatically** with `npx wrangler deploy`. `.assetsignore` keeps repo-only files (README, config) off the site. Missing pages get `404.html`. Old `/halden*` URLs redirect to `portfolio.html`.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `services.html` | Services |
| `portfolio.html` | Portfolio (demo sites and content packs, with filters) |
| `about.html` | About |
| `blog.html` | Blog |
| `contact.html` | Contact form |
| `tools.html` | Free tools: bot checker, question builder, scorecard, facts sheet |
| `aieo-audit.html` | Free AIEO audit request (posts to `/api/lead`, service "Free AIEO audit") |
| `can-you-trust-a-free-ai-audit.html` | Article: Can You Trust a Free AI Audit? One Website Scored From 28 to 100 |
| `do-you-need-llms-txt.html` | Article: Do You Need an llms.txt File? What 137,000 Websites Show |
| `what-gets-you-cited-by-ai.html` | Article: What Gets a Business Cited by AI? The Evidence, Sorted |
| `best-ai-search-tools.html` | Article: AI Search Tools Worth Using in 2027: Start Free, Then Pay |
| `check-your-ai-visibility.html` | Article: Check Your Own AI Visibility in 30 Minutes |
| `which-ai-bots-to-allow.html` | Article: Which AI Bots Should You Let In? A Plain robots.txt Guide |
| `what-is-aieo.html` | Article: What Is AIEO? How to Get Your Brand Cited by AI |
| `seo-vs-aieo-2027.html` | Article: SEO vs. AIEO: Where to Invest Your Content Budget in 2027 |
| `turn-one-event-into-a-month-of-content.html` | Article: How to Turn One Event Into a Month of Content |
| `refresh-old-content.html` | Article: Why Refreshing Old Content Beats Starting From Scratch |
| `future-of-web-ux-2027.html` | Article: The Future of Web UX: Trends That Will Shape 2027 |
| `workflow-content-pack.html` | Content pack: Workflow (client, build-workflow.com) |
| `orrin-quay.html` (assets in `orrin-quay/`) | Concept: Orrin Quay (demo name; labelled as a concept, `noindex`, not in the sitemap; the `LIST` line in the script sets which homes show) |
| `quillon-vane.html` (assets in `quillon-vane/`) | Demo: Quillon Vane (financial advisory) |
| `thrace-vail.html` (assets in `thrace-vail/`) | Demo: Thrace Vail (injury law firm) |
| `ellery-kowal.html` (assets in `ellery-kowal/`) | Demo: Ellery Kowal LLP (law firm) |
| `ashford-vale.html`, `ashford-vale-content-pack.html` | Demo: Ashford & Vale CPA |
| `salt-and-ember.html`, `salt-and-ember-content-pack.html` | Demo: Salt & Ember (restaurant) |

`blog.css` and `blog.js` style and run the blog, articles, tools and audit pages. `site.js` handles the interactive parts: form thank-you messages, portfolio filters, the restaurant menu tabs and the review carousel.

## SEO and crawlability

- **Every page** has a unique title and description, a canonical URL, Open Graph and Twitter tags with a share image (`og-image.jpg`), and schema.org structured data (Organization, WebSite, WebPage, BreadcrumbList; Service on home and services; Blog on the blog; BlogPosting and FAQPage on articles).
- **`robots.txt`** allows all search engines and explicitly welcomes AI crawlers, including FirecrawlAgent, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and Applebot.
- **`sitemap.xml`** lists all 27 pages.
- **`llms.txt`** is a plain-text guide to the site for AI tools ([llmstxt.org](https://llmstxt.org)); **`llms-full.txt`** has the whole site's text in one file.
- **Markdown copies:** every page has a clean markdown version at the same address plus `.md` (for example `services.html.md`), linked from the page with `rel="alternate"`.

## Before going live

- **Forms:** the contact form posts to `/api/lead` (in `src/worker.js`), which emails each message to leads@project10k.dev through Cloudflare Email Routing (`LEAD_EMAIL` binding; the inbox is the `LEAD_INBOX` dashboard variable). The demo-page forms only show a thank-you message.
- **Placeholders** in square brackets (team names, prices, contact details, city names) and grey picture boxes need real content and images.
- After launch, submit `https://project10k.dev/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
- The demo brands (Orrin Quay, Quillon Vane, Thrace Vail, Ellery Kowal, Ashford & Vale, Salt & Ember) are fictional and are labelled as such on every demo page.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## The two 3D demo sites

`quillon-vane/` and `thrace-vail/` have no build step. Text lives in `data.js`, pages and routing in `pages.js`, and the 3D in `js/`: `engine.js` (renderer and glow), `director.js` (ties the 3D to `data-pose` boxes in the page) and `scene.js` (the models). three.js 0.180 is in the same folder. The 3D loads after the text. Visitors with reduced motion, no WebGL or a very slow machine see still images instead (`img/still-*.webp`).
