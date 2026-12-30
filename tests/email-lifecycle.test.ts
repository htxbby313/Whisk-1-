import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDay1UnlockUrl,
  sendDay1ItineraryEmail,
  sendGuidePlannerEmail,
} from '../src/lib/emailService.ts';
import { shouldSendLegacyWelcomeEmail } from '../src/lib/loopsLifecycle.ts';

test('lifecycle emails no-op when outbound email is not configured', async () => {
  const previousResend = process.env.RESEND_API_KEY;
  const previousSmtpHost = process.env.SMTP_HOST;
  const previousSmtpUser = process.env.SMTP_USER;
  const previousSmtpPass = process.env.SMTP_PASS;

  delete process.env.RESEND_API_KEY;
  delete process.env.SMTP_HOST;
  delete process.env.SMTP_USER;
  delete process.env.SMTP_PASS;

  try {
    const day1 = await sendDay1ItineraryEmail({
      to: 'traveler@example.com',
      destination: 'Sydney, Australia',
      tripTitle: 'Sydney harbour days',
      itineraryId: 'trip_test_day1',
      stops: [{ time: '8:30 AM', location: 'The Rocks' }],
    });
    assert.equal(day1.ok, true);
    assert.equal(day1.skipped, true);

    const guide = await sendGuidePlannerEmail({
      to: 'traveler@example.com',
      destination: 'Sydney, Australia',
      guideSlug: 'three-days-in-sydney-without-a-car',
      guideTitle: 'Three Days in Sydney Without a Car',
    });
    assert.equal(guide.ok, true);
    assert.equal(guide.skipped, true);
  } finally {
    if (previousResend === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousResend;
    if (previousSmtpHost === undefined) delete process.env.SMTP_HOST;
    else process.env.SMTP_HOST = previousSmtpHost;
    if (previousSmtpUser === undefined) delete process.env.SMTP_USER;
    else process.env.SMTP_USER = previousSmtpUser;
    if (previousSmtpPass === undefined) delete process.env.SMTP_PASS;
    else process.env.SMTP_PASS = previousSmtpPass;
  }
});

test('legacy welcome email is suppressed when Loops is configured', () => {
  assert.equal(shouldSendLegacyWelcomeEmail('loops_live_key'), false);
  assert.equal(shouldSendLegacyWelcomeEmail(undefined), true);
});

test('Day 1 unlock links carry a sanitized itineraryId for Single Trip checkout', () => {
  assert.equal(
    buildDay1UnlockUrl('https://whisk.travel', 'trip_abc-123'),
    'https://whisk.travel/pricing?itineraryId=trip_abc-123'
  );
  assert.equal(
    buildDay1UnlockUrl('https://whisk.travel/', 'bad id'),
    'https://whisk.travel/pricing'
  );
  assert.equal(buildDay1UnlockUrl('https://whisk.travel'), 'https://whisk.travel/pricing');
});
