import nodemailer from 'nodemailer';
import { env, hasSmtp } from '../config/env.js';

let transporter = null;

function getTransporter() {
  if (!hasSmtp) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

export async function sendLeadNotification(lead) {
  const tx = getTransporter();
  if (!tx || !env.smtp.notifyEmail) return { sent: false, reason: 'SMTP not configured' };

  try {
    await tx.sendMail({
      from: env.smtp.from,
      to: env.smtp.notifyEmail,
      subject: `New ${lead.type.replace('_', ' ')} enquiry from ${lead.name}`,
      text: [
        `Name: ${lead.name}`,
        `Email: ${lead.email}`,
        `Phone: ${lead.phone || 'Not provided'}`,
        `Website: ${lead.website || 'Not provided'}`,
        `Service: ${lead.serviceName || 'Not specified'}`,
        `Plan: ${lead.planName || 'Not specified'}`,
        `Budget: ${lead.budget || 'Not specified'}`,
        `Message: ${lead.message || '—'}`,
      ].join('\n'),
    });
    return { sent: true };
  } catch (err) {
    console.warn('[Mailer] Failed to send notification email:', err.message);
    return { sent: false, reason: err.message };
  }
}
