import * as nodemailer from 'nodemailer';

import { EMAIL_PASSWORD } from './env';

export const EMAIL_FROM = 'no-reply@subdub.com';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: EMAIL_FROM,
    pass: EMAIL_PASSWORD,
  },
});

export default transporter;
