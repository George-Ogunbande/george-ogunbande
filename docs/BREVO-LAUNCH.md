# Brevo launch checklist

Brevo is the only service that sends email for this site. Delivery is off until `EMAIL_DELIVERY=on` is set in Vercel,
and George approves that step. This page covers what has to be true first, how to switch it on, and how to pause it.

Source: Developer Handoff, 24 December 2026.

## How it works

1. A form, booking or payment is saved in one database transaction with its consent records and the Brevo work it
   causes (`brevo_outbox`). The visitor's next screen only appears after that has been saved.
2. The queue is sent straight after the request, and again every 5 minutes by the `brevo-outbox` scheduled job. Each
   contact's actions go out one at a time, in order.
3. Just before each action the site checks again: permission, unsubscribes, the current scorecard attempt, the
   session's status and time, and which lists the contact is on in Brevo.
4. Admin > Client Engine shows what is waiting, sent, skipped (with the reason) and needs review.

| Trigger | List | Added when | Never added, or removed, when |
| --- | --- | --- | --- |
| Newsletter opt-in | 2 | Footer, waitlist or workshop box ticked | Unsubscribed |
| Tips opt-in | 3 | "Client Engine tips" ticked | #8, #9, #10, #11 or #17 |
| Saved start | 6 | Reminders ticked | Finished, opted out, or 48 hours have passed |
| 12/12 | 7 | Finished, and some email permission exists | |
| Follow-up opt-in | 8 | Results are in Brevo and follow-up was ticked | #9, #10, #11, #17 or permission withdrawn |
| Free application | 9 | Application saved | Already booked |
| Booking confirmed | 10 | Confirmed by the site, staff or a signed callback | Cancelled |
| Verified payment | 11 | Stripe confirms the payment (Admin > Client Engine) | |
| 24 hours before | 12 | 20 to 24 hours before the current time | Moved, cancelled or booked too late |
| One hour before | 13 | 30 to 60 minutes before the current time | Moved, cancelled or booked too late |
| Attended | 14 | Staff or the provider confirm it | |
| Missed | 15 | Staff or the provider confirm it | Cancelled, moved or booked again |
| Attended, with permission | 16 | Permission on the application form or given in the session | #11, #17 or permission withdrawn |
| Accelerator application | 17 | Application saved | |
| Chapter notes | 18 | Box ticked with the free chapter | #19 or #20 |
| Reader notes | 19 | Box ticked on the book page | |
| Verified book purchase | 20 | Paid on this site, and an email permission already exists | A purchase alone |

List 5 (`identified_contacts`) belongs to Brevo and is not used.

## Before launch

Settings and access

- [ ] Migration `0021_brevo.sql` is applied, then the new version of the site is deployed.
- [ ] `0022_drop_plain_tokens.sql` is applied **straight after** that deploy. It catches up scorecards started in
      between and removes the old readable link tokens.
- [ ] Vercel has `BREVO_KEY`, `EMAIL_FROM`, `ALERT_RECIPIENT`, `PUBLIC_ORIGIN` and `BREVO_WEBHOOK_TOKEN`.
      `EMAIL_DELIVERY` is still empty.
- [ ] `node scripts/brevo-setup.mjs` reports nothing left to do (attributes, templates and webhooks).
- [ ] Supabase Auth sends through Brevo's SMTP server (`scripts/configure-auth-email.mjs`). Sign-up and password
      emails arrive.

In Brevo

- [ ] All 12 workflows are still inactive. Recheck the account: 27 emails were counted on 24 December 2026.
- [ ] Each workflow starts from its list, has the delays in the handoff, and exits on the lists in the table above.
- [ ] Workflow #6 lets a contact enter again, for repeat attempts. So do #10, #12, #13, #14 and #15, for a second session.
- [ ] Sender and reply address are correct in every email. Check Email 2 first.
- [ ] The Gmail footer and every `[Business mailing address required]` placeholder show the approved address.
- [ ] Emails 6, 7 and 8 use the private link (`SCORECARD_RESUME_URL`), not the general quiz page.
- [ ] Link tracking is off for the private link in emails 6, 7 and 8, so the token isn't kept in click reports.
- [ ] Unsubscribe works, the emails read well on a phone, and offer prices are right (Accelerator CAD $1,997).

Bookings

- [ ] The booking provider is confirmed. If it can call the site, set `BOOKING_CALLBACK_SECRET` and test all five
      events. If not, staff record sessions in Admin > Client Engine.
- [ ] A separate calendar invitation reaches the applicant, and the provider's own confirmation isn't a duplicate of #10.

## Test record

Run the automated checks first. They use a throwaway database and a stand-in for Brevo, so nothing is delivered.

```bash
npm test                                             # routing rules, offline
TEST_PG=postgres://authenticator@127.0.0.1:5432/scolar_check POSTGREST=/path/to/postgrest node tests/stack.mjs
npm run test:flow                                    # the whole journey; writes tests/results.json
```

Then test in Brevo itself with fixtures you own, and record each one. `tests/results.json` has the same fields for the
automated run.

| Fixture ID | UTC time | Expected lists | Actual lists | Workflow entered | Exclusions checked | Message IDs | Pass or fail |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

Cover every row of the routing table, plus: 0/12 without permission, 6/12 opened in a second browser, 12/12, no
permission, opting out during a wait, a repeat attempt, a missing name, a zero score, a tie, a repeated callback, a
cancelled session, a moved session, a late booking, attended, missed, both alert emails, and a repeat purchase.

## Switching on

1. George approves the launch in writing.
2. Set `EMAIL_DELIVERY=on` in Vercel and redeploy. Actions saved while delivery was off go out within 5 minutes.
   Emails tied to a moment (such as "I received your application") are skipped if they are over 72 hours late.
3. Activate the workflows in Brevo one at a time, starting with #9 and #10. Add your own test contact and check each
   email before activating the next.
4. Watch Admin > Client Engine (To review) and Admin > Emails for the first day.

## Pausing

Clear `EMAIL_DELIVERY` in Vercel and redeploy. New work keeps being saved in order and nothing is lost. Emails already
handed to a Brevo workflow continue there, so pause those workflows in Brevo too.

## Retiring the previous email provider

The code no longer uses it. Once sign-in emails have been seen arriving through Brevo, remove its key from Vercel, and
its DKIM and return-path records at the domain registrar after checking that nothing else uses them. Keep the
`brevo1`/`brevo2` DKIM records, `brevo-code`, DMARC and the mailbox (MX and SPF) records.
