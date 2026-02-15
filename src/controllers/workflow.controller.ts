import * as dayjs from 'dayjs';
import { serve } from '@upstash/workflow/hono';
import { WorkflowContext } from '@upstash/workflow';

import Subscription, { SubscriptionType } from '../models/subsciption.model';
import { sendReminderEmail } from '../utils/send-email';

const REMINDERS = [7, 1];

const sleepUntilReminder = async (
  context: WorkflowContext,
  label: string,
  date: dayjs.Dayjs,
) => {
  console.log(
    `Sleeping until ${label} at ${date.format('YYYY-MM-DD HH:mm:ss')}`,
  );
  const diff = date.diff(dayjs(), 'millisecond');
  await context.sleep(label, diff);
};

const triggerReminder = async (
  context: WorkflowContext,
  label: string,
  subsciption: SubscriptionType,
) => {
  console.log(`Triggering reminder for ${label} at `);
  await context.run(label, async () => {
    console.log(`Reminder for ${label} triggered`);
    await sendReminderEmail(subsciption.user.email, label, subsciption);
  });
};

export const sendReminders = serve<{ subsciptionId: string }>(
  async (context) => {
    const { subsciptionId } = context.requestPayload;

    const subsciption = await context.run('get-subsciption', async () => {
      return Subscription.findById(subsciptionId).populate(
        'user',
        'name email',
      );
    });

    if (!subsciption || subsciption.status !== 'active') {
      console.log('Subsciption not found or not active. Exiting workflow.');
      return;
    }

    const renewalDate = dayjs(subsciption.renewalDate);

    if (renewalDate.isBefore(dayjs())) {
      console.log(
        `Renewal date is in the past for ${subsciptionId}. Exiting workflow.`,
      );
      return;
    }

    for (const daysBefore of REMINDERS) {
      // Example: If the renewal date is 2026-03-01 and the reminder is 7 days before, the reminder date will be 2026-02-22
      const reminderDate = renewalDate.subtract(daysBefore, 'day');
      // If the reminder date is in the future, sleep until the reminder date
      if (reminderDate.isAfter(dayjs())) {
        await sleepUntilReminder(
          context,
          `reminder-${daysBefore}-days-before`,
          reminderDate,
        );
      }

      await triggerReminder(
        context,
        `reminder-${daysBefore}-days-before`,
        subsciption as unknown as SubscriptionType,
      );
    }
  },
);
