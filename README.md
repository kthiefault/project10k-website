# Project10k

Static website for **Project10k**, a content studio: digital content, SEO & AIEO, and maintenance & growth.

Plain HTML, CSS and a little JavaScript. No build step and no dependencies, so it deploys as-is to Vercel, Netlify, GitHub Pages or any static host.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| `portfolio.html` | Portfolio (demo sites and content packs, with filters) |
| `about.html` | About |
| `services.html` | Services |
| `blog.html` | Blog |
| `contact.html` | Contact form |
| `halden.html`, `halden-content-pack.html` | Demo: Halden Residences (condo tower) |
| `ashford-vale.html`, `ashford-vale-content-pack.html` | Demo: Ashford & Vale CPA |
| `salt-and-ember.html`, `salt-and-ember-content-pack.html` | Demo: Salt & Ember (restaurant) |

`site.js` handles the interactive parts: form thank-you messages, portfolio filters, the restaurant menu tabs and the review carousel.

## Before going live

- **Forms** only show a thank-you message. Connect them to a form service (Formspree, Netlify Forms, etc.) in `site.js`.
- **Placeholders** in square brackets (team names, prices, contact details, city names) and grey picture boxes need real content and images.
- The three demo brands are fictional and are labelled as such on every demo page.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.
