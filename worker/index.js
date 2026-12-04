// NaosLearn: serves the static site and emails form enquiries via Cloudflare Email Routing.
import { EmailMessage } from "cloudflare:email";

const FROM = "website@naoslearn.com";
const TO = "iamanexjose@gmail.com"; // must be a verified destination in Email Routing
const MAX = 20000;

const clean = (v) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 300);
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

async function enquiry(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "Use POST" }, 405);
  const raw = await request.text();
  if (raw.length > MAX) return json({ ok: false, error: "Too large" }, 413);
  let data;
  try { data = JSON.parse(raw); } catch { return json({ ok: false, error: "Bad JSON" }, 400); }
  if (data._honey) return json({ ok: true });

  const type = clean(data["Enquiry type"] || "enquiry");
  const name = clean(data["Your name"] || data["Full name"] || data["School name"] || "Website visitor");
  const reply = clean(data._replyto || data["Email"]);
  const subject = clean(data._subject || `NaosLearn: ${type}`) + ` - ${name}`;
  const lines = Object.entries(data)
    .filter(([k]) => !k.startsWith("_"))
    .map(([k, v]) => `${k}: ${String(v ?? "").slice(0, 2000)}`)
    .join("\n");
  const id = `<${crypto.randomUUID()}@naoslearn.com>`;
  const headers = [
    `From: NaosLearn website <${FROM}>`,
    `To: ${TO}`,
    reply && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply) ? `Reply-To: ${reply}` : null,
    `Subject: ${subject}`,
    `Message-ID: ${id}`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
  ].filter(Boolean).join("\r\n");
  const body = `New ${type} from naoslearn.com\n\n${lines}\n`;
  try {
    await env.MAILER.send(new EmailMessage(FROM, TO, headers + "\r\n\r\n" + body));
    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, error: "Could not send" }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.naoslearn.com") {
      url.hostname = "naoslearn.com";
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === "/api/enquiry") return enquiry(request, env);
    if (url.pathname === "/api/health") return json({ ok: true });
    return env.ASSETS.fetch(request);
  },
};
