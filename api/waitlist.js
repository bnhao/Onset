import { metric } from '@vercel/functions';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_ROLES = new Set(['developer', 'shiftWorker', 'biohacker', 'other']);
const VALID_DEVICES = new Set(['nightstand', 'mattress', 'appleWatch']);

const COPY = {
  en: {
    subject: "You're on the Onset beta waitlist",
    preheader: 'Your spot for the iOS beta is confirmed.',
    heading: "You're on the list.",
    intro:
      'Thanks for signing up for Onset — the alarm that waits until you actually fall asleep before counting your night.',
    detailsLabel: 'Your setup',
    emailRow: 'Email',
    roleRow: 'Profile',
    deviceRow: 'Device',
    nextSteps:
      'We are opening the iOS TestFlight beta in waves in Q1 2027. You will only hear from us again when your invite is ready.',
    privacy: 'Onset processes everything on your iPhone and Apple Watch. Bedroom audio is never recorded or uploaded.',
    signoff: '— The Onset team',
    roles: {
      developer: 'Developer or night owl',
      shiftWorker: 'Shift worker',
      biohacker: 'Athlete or recovery-focused',
      other: 'Light or anxious sleeper',
    },
    devices: {
      nightstand: 'iPhone on the nightstand',
      mattress: 'iPhone near the pillow',
      appleWatch: 'Apple Watch',
    },
  },
  fr: {
    subject: "Votre inscription à la bêta d'Onset est confirmée",
    preheader: 'Votre place sur la liste d’attente iOS est enregistrée.',
    heading: 'Vous êtes sur la liste.',
    intro:
      'Merci pour votre inscription à Onset — le réveil qui attend votre endormissement réel avant de décompter votre nuit.',
    detailsLabel: 'Votre configuration',
    emailRow: 'E-mail',
    roleRow: 'Profil',
    deviceRow: 'Appareil',
    nextSteps:
      "Nous ouvrons la bêta iOS TestFlight par vagues au T1 2027. Nous vous écrirons uniquement lorsque votre invitation sera prête.",
    privacy: "Onset traite tout sur votre iPhone et votre Apple Watch. Aucun son de la chambre n'est enregistré ni transmis.",
    signoff: "— L'équipe Onset",
    roles: {
      developer: 'Développeur ou couche-tard',
      shiftWorker: 'Horaires décalés',
      biohacker: 'Athlète ou récupération',
      other: 'Sommeil léger ou anxieux',
    },
    devices: {
      nightstand: 'iPhone sur la table de chevet',
      mattress: "iPhone près de l'oreiller",
      appleWatch: 'Apple Watch',
    },
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildConfirmationEmail({ email, role, device, lang }) {
  const c = lang === 'fr' ? COPY.fr : COPY.en;
  const roleLabel = role && c.roles[role] ? c.roles[role] : null;
  const deviceLabel = device && c.devices[device] ? c.devices[device] : null;

  const rows = [
    [c.emailRow, email],
    ...(roleLabel ? [[c.roleRow, roleLabel]] : []),
    ...(deviceLabel ? [[c.deviceRow, deviceLabel]] : []),
  ];

  const rowsHtml = rows
    .map(
      ([label, val], idx) => `
        <tr>
          <td style="padding: 10px 0; ${idx > 0 ? 'border-top: 1px solid rgba(238,240,245,0.08);' : ''} color: #838ca1; font-size: 13px;">
            ${escapeHtml(label)}
          </td>
          <td style="padding: 10px 0; ${idx > 0 ? 'border-top: 1px solid rgba(238,240,245,0.08);' : ''} color: #eef0f5; font-size: 13px; text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">
            ${escapeHtml(val)}
          </td>
        </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="dark" />
    <title>${escapeHtml(c.subject)}</title>
  </head>
  <body style="margin: 0; padding: 32px 16px; background-color: #0b0d14; color: #eef0f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">
      ${escapeHtml(c.preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; margin: 0 auto; background-color: #11141c; border: 1px solid rgba(238,240,245,0.1); border-radius: 16px; padding: 32px;">
      <tr>
        <td>
          <div style="margin-bottom: 24px;">
            <span style="display: inline-block; width: 3px; height: 14px; background-color: #e0a060; border-radius: 2px; vertical-align: middle; margin-right: 8px;"></span>
            <span style="font-size: 16px; font-weight: 600; color: #eef0f5; vertical-align: middle; letter-spacing: -0.01em;">Onset</span>
          </div>

          <h1 style="margin: 0 0 14px; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 28px; line-height: 1.15; color: #eef0f5;">
            ${escapeHtml(c.heading)}
          </h1>

          <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #a3a9b8;">
            ${escapeHtml(c.intro)}
          </p>

          <div style="background-color: #07080d; border: 1px solid rgba(238,240,245,0.08); border-radius: 12px; padding: 14px 18px; margin-bottom: 24px;">
            <div style="font-size: 11px; color: #838ca1; margin-bottom: 6px;">
              ${escapeHtml(c.detailsLabel)}
            </div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              ${rowsHtml}
            </table>
          </div>

          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #a3a9b8;">
            ${escapeHtml(c.nextSteps)}
          </p>

          <p style="margin: 0 0 24px; font-size: 13px; line-height: 1.5; color: #838ca1;">
            ${escapeHtml(c.privacy)}
          </p>

          <p style="margin: 0; font-size: 13px; color: #e0a060;">
            ${escapeHtml(c.signoff)}
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textLines = [
    `Onset — ${c.heading}`,
    '',
    c.intro,
    '',
    `${c.detailsLabel}:`,
    ...rows.map(([label, val]) => `- ${label}: ${val}`),
    '',
    c.nextSteps,
    '',
    c.privacy,
    '',
    c.signoff,
  ];

  return {
    subject: c.subject,
    html,
    text: textLines.join('\n'),
  };
}

export async function POST(request) {
  const startedAt = performance.now();
  let outcome = 'error';

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      outcome = 'validation_error';
      metric('waitlist.signup', 1, { outcome });
      return Response.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 });
    }

    // Honeypot check for automated bots
    if (body?.website) {
      outcome = 'honeypot';
      metric('waitlist.signup', 1, { outcome });
      return Response.json({ ok: true, delivery: 'simulated' });
    }

    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
      outcome = 'validation_error';
      metric('waitlist.signup', 1, { outcome });
      return Response.json({ ok: false, error: 'Valid email address required.' }, { status: 400 });
    }

    const role = VALID_ROLES.has(body?.role) ? body.role : null;
    const device = VALID_DEVICES.has(body?.device) ? body.device : null;
    const lang = typeof body?.lang === 'string' && body.lang.startsWith('fr') ? 'fr' : 'en';

    const apiKey = process.env.RESEND_API_KEY?.trim();
    const from = process.env.WAITLIST_FROM_EMAIL?.trim() || 'Onset <onboarding@resend.dev>';
    const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();

    if (!apiKey) {
      outcome = 'simulated';
      metric('waitlist.signup', 1, { outcome, delivery: 'simulated' });
      return Response.json({
        ok: true,
        delivery: 'simulated',
        email,
      });
    }

    const { subject, html, text } = buildConfirmationEmail({ email, role, device, lang });

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        html,
        text,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      console.error('Resend email send failed:', emailRes.status, errText);
      outcome = 'error';
      metric('waitlist.signup', 1, { outcome, delivery: 'failed' });
      return Response.json(
        { ok: false, error: 'Unable to send confirmation email right now.' },
        { status: 502 }
      );
    }

    if (audienceId) {
      try {
        await fetch(`https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            unsubscribed: false,
          }),
        });
      } catch (audienceErr) {
        console.error('Resend audience sync warning:', audienceErr);
      }
    }

    outcome = 'sent';
    metric('waitlist.signup', 1, { outcome, delivery: 'sent' });
    return Response.json({
      ok: true,
      delivery: 'sent',
      email,
    });
  } catch (err) {
    console.error('Waitlist signup unexpected error:', err);
    outcome = 'error';
    metric('waitlist.signup', 1, { outcome });
    return Response.json({ ok: false, error: 'Internal server error.' }, { status: 500 });
  } finally {
    metric('waitlist.duration_ms', Math.round(performance.now() - startedAt), { outcome });
  }
}
