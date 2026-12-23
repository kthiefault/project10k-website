[← All articles](https://project10k.dev/blog.html)

TECHNICAL · 3 min read

# Which AI Bots Should You Let In? A Plain robots.txt Guide

By the Project10k team · December 23, 2026

![A row of closed black doors with one bright green door standing open](https://project10k.dev/images/which-ai-bots-to-allow.jpg)

## The short version

- Blocking “AI” in one sweep can remove you from ChatGPT’s search answers.
- Search crawlers and training crawlers are separate. You can allow one and block the other.
- Some visits are made for a person, and robots.txt may not stop those.

Many websites block AI crawlers without knowing it. A setting was switched on, or a developer pasted in a list. If you want AI assistants to recommend you, check that you’re letting the right ones in.

## Three kinds of bot

**Search crawlers** read your pages so an assistant can find and cite them. You almost certainly want these.

**Training crawlers** collect text to build future models. Whether to allow them is a choice about your content, not your visibility today.

**User visits** happen when someone asks an assistant to open your page. A person is waiting on the other end.

## Who’s who

(Chart: comparison table)

## The mistake to avoid

OpenAI says sites that opt out of OAI-SearchBot won’t be shown in ChatGPT’s search answers. Blocking GPTBot alone doesn’t do that. If your robots.txt file blocks both, you’ve probably given up more than you meant to.

Google works differently. AI Overviews and AI Mode are part of Google Search, so Googlebot covers them. Google-Extended is a separate control that doesn’t affect Google Search.

## A file you can copy

This lets search in and keeps the main training crawlers out. If you’re happy to be used for training, delete the second block.

```
# Search and assistants: welcome
User-agent: *
Allow: /

# Training only: no thanks
User-agent: GPTBot
User-agent: Google-Extended
User-agent: ClaudeBot
User-agent: CCBot
Disallow: /

Sitemap: https://www.example.com/sitemap.xml
```

## Check yours

Your file is at yourwebsite.com/robots.txt. Paste it into our [free checker](https://project10k.dev/tools.html#robots) to see which bots can get in. If you use Cloudflare or another security service, check its bot settings too, because it can block crawlers before they ever see the file.

## Common questions

### Does robots.txt stop every bot?

No. It’s a request that well-behaved crawlers follow. OpenAI also says the rules may not apply to ChatGPT-User, because a person started the visit.

### Will blocking GPTBot hurt my Google ranking?

No. GPTBot belongs to OpenAI and has nothing to do with Google Search.

### How quickly do changes take effect?

OpenAI says it can take about 24 hours for its search systems to adjust after you update the file.

## Sources

- [OpenAI: overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- [Google Search Central: optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

---

Source: https://project10k.dev/which-ai-bots-to-allow.html
