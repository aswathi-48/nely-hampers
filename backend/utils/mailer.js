import nodemailer from 'nodemailer';
import { buildOrderEmail } from './orderEmail.js';

// SMTP settings come from the root .env:
//   SMTP_USER, SMTP_PASS            (required; for Gmail use an App Password)
//   SMTP_HOST (default smtp.gmail.com), SMTP_PORT (default 465)
//   ORDER_NOTIFY_EMAIL              (where new-order emails are sent)
//   MAIL_FROM                       (optional; defaults to SMTP_USER)

let transport = null;

export const mailConfigured = () =>
  Boolean(process.env.SMTP_USER && process.env.SMTP_PASS && process.env.ORDER_NOTIFY_EMAIL);

const getTransport = () => {
  if (transport) return transport;
  const port = Number(process.env.SMTP_PORT) || 465;
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transport;
};

// Lets tests swap in a fake transport (e.g. nodemailer's jsonTransport).
export const setMailTransport = (t) => {
  transport = t;
};

// Emails the shop owner about a new order. Never throws: a mail problem must not fail the order.
export const notifyOrderByEmail = async (order, customer) => {
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!transport && !mailConfigured()) {
    console.warn('[mail] Order email skipped: set SMTP_USER, SMTP_PASS and ORDER_NOTIFY_EMAIL in .env');
    return { sent: false, reason: 'not-configured' };
  }
  try {
    const { subject, html, text } = buildOrderEmail(order, customer);
    const info = await getTransport().sendMail({
      from: `"Nely Hampers Orders" <${process.env.MAIL_FROM || process.env.SMTP_USER}>`,
      to,
      replyTo: customer?.email || undefined,
      subject,
      html,
      text,
    });
    console.log(`[mail] Order ${order.orderNumber} emailed to owner (${info.messageId || 'ok'})`);
    return { sent: true };
  } catch (error) {
    console.error(`[mail] Could not email order ${order.orderNumber}: ${error.message}`);
    return { sent: false, reason: error.message };
  }
};
