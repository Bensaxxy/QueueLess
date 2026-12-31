# QueueLess Phase 6: Notifications

## What is included

- MongoDB notification, preference, delivery, outbox, and push-subscription records.
- Recipient-scoped business and customer APIs. Customer requests require the ticket access token header; email is never used to authorize ticket access.
- Durable outbox writes for ticket joins, cancellations, execution actions, queue status/archive changes, and capacity thresholds.
- A bounded background worker with expiring leases, retry backoff, terminal failure state, email delivery through the existing SMTP service, and optional Web Push.
- Dashboard notification bell/feed, customer ticket update history, channel preferences, service worker notifications, and click-through to an internal QueueLess page.
- A periodic bounded check that alerts a customer when their turn is near.

## Environment

Web Push is off unless explicitly enabled. To configure it, generate a VAPID key pair with the `web-push` CLI and set these values in the server environment:

```dotenv
WEB_PUSH_ENABLED=true
WEB_PUSH_VAPID_PUBLIC_KEY=<public-key>
WEB_PUSH_VAPID_PRIVATE_KEY=<private-key>
WEB_PUSH_VAPID_SUBJECT=mailto:operations@example.com
```

Set the matching public key in the client build environment:

```dotenv
VITE_WEB_PUSH_PUBLIC_KEY=<same-public-key>
```

The push button is hidden when that public key is not present. Email notifications remain opt-in. Customers can opt in when joining with an email address, then change that preference on their ticket page.

## MongoDB indexes and retention

The server creates notification indexes at startup in every environment. Notification records expire after 180 days; outbox and delivery records expire after 30 days. TTL deletion is asynchronous in MongoDB. The outbox/delivery unique keys make retries and worker restarts idempotent.

## Operational notes

- Worker polls are bounded and serialized within one process. Multiple server instances coordinate through atomic MongoDB leases.
- Email or push delivery failures do not roll back a ticket/queue action. Retryable failures back off with jitter; after the configured attempt count they become terminal `failed` records.
- Browser push uses supported HTTPS browser push endpoints only. Expired provider subscriptions (404/410) are deactivated.
- The service worker is served from `/sw.js`; deploy the client build to its normal root origin so the worker scope covers the app.
- No SMTP credentials or VAPID private key belong in the client environment or source control.

## Manual verification checklist

1. Join a public queue without selecting email notifications. Confirm the ticket works and the customer preference remains email-off.
2. Join with an email address and explicit email opt-in. Confirm an in-app notification appears and an email delivery job is processed.
3. Call, start, complete, skip, requeue, and cancel tickets. Confirm one notification per source event and recipient.
4. Pause, resume, close, and archive queues. Confirm active ticket holders receive availability updates where applicable.
5. Set queue capacity and cross the 80% and 100% thresholds. Confirm deduplicated business alerts.
6. Open dashboard and customer ticket pages in separate browser sessions. Confirm the feed/unread count refreshes and customer access without the ticket token is rejected.
7. Enable push in a supported HTTPS browser, receive a test notification, click it, and confirm navigation stays on the QueueLess origin.
8. Stop the server during a delivery, restart it, and confirm expired leases are reclaimed without duplicating notification records.

## Known limits

The turn-approaching reconciliation is a bounded periodic scan, not a database change stream. It evaluates active queue tickets and deduplicates a notification in a five-minute window. Queue-level customer notices are capped to the configured reconciliation batch size so a single status change cannot create an unbounded burst.
