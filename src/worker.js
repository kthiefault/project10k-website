// Serves the static site, plus POST /api/lead for the contact form.
// html_handling is "none", so .html URLs stay as-is; "/" is mapped to index.html here.
import { EmailMessage } from "cloudflare:email";

const FROM = "website@project10k.dev";
const TO_HEADER = "leads@project10k.dev"; // Gmail filter labels these P10K/leads
const LIMITS = { name: 120, email: 200, company: 160, service: 80, message: 5000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/lead") return handleLead(request, env);
    // Old Halden demo pages now point to the Commercial Renders page.
    if (url.pathname.startsWith("/halden")) {
      return Response.redirect(`${url.origin}/commercial-renders.html`, 301);
    }
    if (url.pathname === "/thomas-george") {
      return Response.redirect(`${url.origin}/thomas-george/`, 301);
    }
    if (url.pathname === "/thomas-george/") {
      url.pathname = "/thomas-george/index.html";
      return env.ASSETS.fetch(new Request(url, request));
    }
    if (url.pathname === "/") {
      url.pathname = "/index.html";
      return env.ASSETS.fetch(new Request(url, request));
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleLead(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }

  // Honeypot: real people never fill this hidden field. Pretend success to bots.
  if (data.website) return json({ ok: true });

  const f = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    f[key] = String(data[key] ?? "").trim().slice(0, max);
  }
  if (!f.name || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(f.email)) {
    return json({ ok: false, error: "invalid" }, 400);
  }

  const oneLine = (s) => s.replace(/[\r\n]+/g, " ");
  const subject = `New lead: ${oneLine(f.name)}${f.service ? ` (${oneLine(f.service)})` : ""}`;
  const body = [
    "New message from the project10k.dev contact form.",
    "",
    `Name:    ${f.name}`,
    `Email:   ${f.email}`,
    `Company: ${f.company || "-"}`,
    `Needs:   ${f.service || "-"}`,
    "",
    "Message:",
    f.message || "-",
    "",
    "Reply to this email to answer them directly.",
  ].join("\r\n");

  const raw = [
    `From: "project10k.dev website" <${FROM}>`,
    `To: <${TO_HEADER}>`,
    `Reply-To: "${oneLine(f.name).replace(/"/g, "")}" <${f.email}>`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@project10k.dev>`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    base64(body).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");

  if (!env.LEAD_INBOX) {
    console.error("LEAD_INBOX is not set");
    return json({ ok: false, error: "not_configured" }, 500);
  }
  try {
    // LEAD_INBOX is a dashboard variable; it must be a verified Email Routing address.
    await env.LEAD_EMAIL.send(new EmailMessage(FROM, env.LEAD_INBOX, raw));
  } catch (err) {
    console.error("lead email failed", err);
    return json({ ok: false, error: "send_failed" }, 502);
  }
  return json({ ok: true });
}

function encodeHeader(s) {
  return /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${base64(s)}?=`;
}

function base64(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
