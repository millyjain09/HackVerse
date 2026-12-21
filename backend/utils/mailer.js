import nodemailer from 'nodemailer';

export const getSmtpConfig = () => {
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');

  if (!brevoKey && !resendKey && (!user || !pass)) return null;

  const customHost = (process.env.SMTP_HOST || '').trim();
  const customPort = Number(process.env.SMTP_PORT) || 0;
  const host = customHost || 'smtp.gmail.com';
  const isDefaultGmail = !customHost && !customPort;

  const candidates =
    user && pass
      ? isDefaultGmail
        ? [
            { host: 'smtp.gmail.com', port: 465, secure: true },
            { host: 'smtp.gmail.com', port: 587, secure: false },
          ]
        : [
            {
              host,
              port: customPort || 465,
              secure: process.env.SMTP_SECURE
                ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
                : (customPort || 465) === 465,
            },
          ]
      : [];

  return {
    user: user || (process.env.EMAIL_FROM || 'noreply@hackverse.io').trim(),
    pass,
    brevoKey,
    resendKey,
    candidates,
  };
};

const sendViaBrevoApi = async (brevoKey, senderEmail, mailOptions) => {
  const startedAt = Date.now();
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': brevoKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: 'HackVerse', email: senderEmail },
      to: [{ email: mailOptions.to }],
      subject: mailOptions.subject,
      htmlContent: mailOptions.html || undefined,
      textContent: mailOptions.text || undefined,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Brevo API error (${res.status})`);
    err.code = `HTTP_${res.status}`;
    throw err;
  }
  return {
    info: { messageId: data?.messageId || 'brevo-ok', accepted: [mailOptions.to], rejected: [] },
    host: 'api.brevo.com',
    port: 443,
    elapsedMs: Date.now() - startedAt,
  };
};

const sendViaResendApi = async (resendKey, senderEmail, mailOptions) => {
  const startedAt = Date.now();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: mailOptions.from || `HackVerse <${senderEmail}>`,
      to: [mailOptions.to],
      subject: mailOptions.subject,
      html: mailOptions.html || undefined,
      text: mailOptions.text || undefined,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Resend API error (${res.status})`);
    err.code = `HTTP_${res.status}`;
    throw err;
  }
  return {
    info: { messageId: data?.id || 'resend-ok', accepted: [mailOptions.to], rejected: [] },
    host: 'api.resend.com',
    port: 443,
    elapsedMs: Date.now() - startedAt,
  };
};

export const sendEmailWithFallback = async (smtp, mailOptions) => {
  let lastError = null;

  if (smtp.brevoKey) {
    try {
      return await sendViaBrevoApi(smtp.brevoKey, smtp.user, mailOptions);
    } catch (err) {
      lastError = err;
      console.warn('⚠️ Brevo HTTPS email failed:', err.message);
    }
  }

  if (smtp.resendKey) {
    try {
      return await sendViaResendApi(smtp.resendKey, smtp.user, mailOptions);
    } catch (err) {
      lastError = err;
      console.warn('⚠️ Resend HTTPS email failed:', err.message);
    }
  }

  for (let i = 0; i < smtp.candidates.length; i += 1) {
    const { host, port, secure } = smtp.candidates[i];
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      family: 4,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: { user: smtp.user, pass: smtp.pass },
    });

    const startedAt = Date.now();
    try {
      const info = await transporter.sendMail(mailOptions);
      transporter.close?.();
      return { info, host, port, elapsedMs: Date.now() - startedAt };
    } catch (err) {
      transporter.close?.();
      lastError = err;
      const isAuthError = err?.code === 'EAUTH' || err?.responseCode === 535 || err?.responseCode === 534;
      console.warn(
        `⚠️ SMTP attempt ${i + 1}/${smtp.candidates.length} via ${host}:${port} failed in ${Date.now() - startedAt}ms:`,
        err?.code || '',
        err?.responseCode || '',
        err?.message
      );
      if (isAuthError) break;
    }
  }
  throw lastError;
};
