import nodemailer, { type Transporter } from "nodemailer";

let transporterPromise: Promise<Transporter> | null = null;
let isEthereal = false;

const getTransporter = (): Promise<Transporter> => {
  if (transporterPromise) return transporterPromise;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporterPromise = Promise.resolve(
      nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }),
    );
  } else {
    isEthereal = true;
    transporterPromise = nodemailer.createTestAccount().then((account) => {
      console.log(`Ethereal Email ready: ${account.user}`);
      return nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: {
          user: account.user,
          pass: account.pass,
        },
      });
    });
  }

  return transporterPromise;
};

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export const sendEmail = async (
  options: SendEmailOptions,
): Promise<{ previewUrl: string | null }> => {
  const transporter = await getTransporter();
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || '"BookSwap" <no-reply@bookswap.local>',
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });

  const previewUrl = isEthereal
    ? nodemailer.getTestMessageUrl(info) || null
    : null;
  if (previewUrl) {
    console.log(`Email preview URL: ${previewUrl}`);
  }

  return { previewUrl };
};
