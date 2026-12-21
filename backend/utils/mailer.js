import nodemailer from 'nodemailer';

export const getSmtpConfig = () => {
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASS || '').replace(/\s+/g, '');
  if (!user || !pass) return null;

  const customHost = (process.env.SMTP_HOST || '').trim();
  const customPort = Number(process.env.SMTP_PORT) || 0;
  const host = customHost || 'smtp.gmail.com';
  const isDefaultGmail = !customHost && !customPort;

  const candidates = isDefaultGmail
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
      ];

  return { user, pass, candidates };
};

export const sendEmailWithFallback = async (smtp, mailOptions) => {
  let lastError = null;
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
