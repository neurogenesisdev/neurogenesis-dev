// POST /api/contact — Cloudflare Pages Function behind the /contact form
// (site-design-system.md §7). Plain form post, no JS needed on the form itself:
//   honeypot → validation → Turnstile siteverify → Brevo transactional mail
//   → 303 to /contact/sent or /contact/error (/de/contact/… for lang=de).
// Nothing is stored by the site. Logs carry the failed stage and an HTTP status only:
// never a message body, an address or a key.
// Secrets: BREVO_API_KEY, TURNSTILE_SECRET_KEY (Pages secrets, production + preview).
// No @cloudflare/workers-types dependency: the two types the handler needs are below.

interface Env {
  BREVO_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export const LIMITS = {
  name: 200,
  email: 320,
  messageMin: 10,
  messageMax: 5000,
} as const;

/** Field names of the form (ContactForm.astro). `website` is the honeypot. */
export const FIELDS = {
  name: 'name',
  email: 'email',
  message: 'message',
  lang: 'lang',
  honeypot: 'website',
  turnstile: 'cf-turnstile-response',
} as const;

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const SENDER = { name: 'neurogenesis.dev contact-form', email: 'contact@neurogenesis.dev' };
const RECIPIENT = 'luiswg@neurogenesis.dev';

// One @, no whitespace, a dot in the domain. Deliverability is Brevo's job.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** Returns the cleaned input, or null when a field breaks its limit. */
export function validate(form: FormData): ContactInput | null {
  // A name goes into the subject line: no line breaks.
  const name = text(form.get(FIELDS.name)).replace(/[\r\n]+/g, ' ');
  const email = text(form.get(FIELDS.email));
  const message = text(form.get(FIELDS.message));

  if (name.length < 1 || name.length > LIMITS.name) return null;
  if (email.length > LIMITS.email || !EMAIL.test(email)) return null;
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) return null;
  return { name, email, message };
}

/** The Brevo request body for one message. */
export function buildMail(input: ContactInput): Record<string, unknown> {
  return {
    sender: SENDER,
    to: [{ email: RECIPIENT }],
    replyTo: { email: input.email, name: input.name },
    subject: `Kontaktformular: ${input.name}`,
    textContent: `Name: ${input.name}\nE-Mail: ${input.email}\n\n${input.message}`,
  };
}

async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  const res = await fetch(SITEVERIFY_URL, { method: 'POST', body });
  if (!res.ok) return false;
  const result: unknown = await res.json();
  return typeof result === 'object' && result !== null && 'success' in result && result.success === true;
}

async function sendMail(input: ContactInput, apiKey: string): Promise<number> {
  const res = await fetch(BREVO_URL, {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(buildMail(input)),
  });
  return res.status;
}

export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.redirect(new URL('/contact/error', request.url).href, 303);
  }

  const base = form.get(FIELDS.lang) === 'de' ? '/de/contact' : '/contact';
  const redirect = (outcome: 'sent' | 'error'): Response =>
    Response.redirect(new URL(`${base}/${outcome}`, request.url).href, 303);
  const fail = (stage: string, status?: number): Response => {
    console.error(`contact: ${stage}${status === undefined ? '' : ` (${status})`}`);
    return redirect('error');
  };

  // Honeypot filled: answer like a success, send nothing.
  if (text(form.get(FIELDS.honeypot)) !== '') return redirect('sent');

  const input = validate(form);
  if (!input) return fail('validation');

  if (!env.TURNSTILE_SECRET_KEY || !env.BREVO_API_KEY) return fail('config');

  try {
    const token = text(form.get(FIELDS.turnstile));
    const ip = request.headers.get('CF-Connecting-IP');
    if (!token || !(await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, ip))) return fail('turnstile');

    const status = await sendMail(input, env.BREVO_API_KEY);
    if (status < 200 || status >= 300) return fail('brevo', status);
  } catch {
    return fail('network');
  }

  return redirect('sent');
};
