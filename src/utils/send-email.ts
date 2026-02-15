import * as dayjs from 'dayjs';
import { emailTemplates } from './email-template';
import type { SubscriptionType } from '../models/subsciption.model';
import { SERVER_URL } from '../config/env';
import transporter, { EMAIL_FROM } from '../config/mailer';

export const sendReminderEmail = async (
  to: string,
  type: string,
  subscription: SubscriptionType,
) => {
  if (!to || !type || !subscription) {
    throw new Error('Missing required fields');
  }

  const template = emailTemplates.find((template) => template.label === type);

  if (!template) {
    throw new Error('Template not found');
  }

  const mailInfo = {
    userName: subscription.user.name,
    subscriptionName: subscription.name,
    renewalDate: dayjs(subscription.renewalDate).format('DD/MM/YYYY'),
    planName: subscription.name,
    price: `${subscription.price} ${subscription.currency} per ${subscription.frequency}`,
    paymentMethod: subscription.paymentMethod,
    daysLeft: dayjs(subscription.renewalDate).diff(dayjs(), 'day'),
    accountSettingsLink: `${SERVER_URL}/user/settings`,
    supportLink: `${SERVER_URL}/support`,
  };

  const message = template.generateBody(mailInfo);
  const subject = template.generateSubject(mailInfo);

  const mailOptions = {
    from: EMAIL_FROM,
    to,
    subject,
    html: message,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('Error sending email:', error);
    } else {
      console.log('Email sent:', info.response);
    }
  });
};
