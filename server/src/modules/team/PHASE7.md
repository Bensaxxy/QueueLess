# Team membership rollout

Existing business owners remain authoritative through `Business.ownerId`. The membership model adds an indexed, idempotent owner membership record and stores staff membership, status, role, and queue/service assignments. Run the owner compatibility migration from the `server` directory with:

```sh
npm run migrate:team-memberships
```

The migration only performs `$setOnInsert` upserts keyed by business and owner. It does not remove or update an existing owner or user record. Run it against the intended database using the deployment environment's `MONGODB_URI`; do not run it against production until the deployment window and backup are confirmed.

The dashboard now exposes a workspace selector for every active owned business and active membership. Authenticated REST requests carry the selected workspace in `X-Business-Id`; the server verifies ownership or active membership before using it. Socket.IO authentication carries the same workspace ID and performs the same membership check. On workspace changes, the browser reloads so the old business query cache and socket are discarded before the new context starts.

Membership role, status and assignment changes are watched through a MongoDB change stream. Each server instance listens to the shared membership collection and closes matching local sockets after a committed change, so horizontal instances do not wait for periodic authorization revalidation. This requires a MongoDB replica set or Atlas deployment with change streams enabled. The existing periodic authorization revalidation remains a fallback.

For new invitees, registration creates their account using a password they choose. The verification email link carries the one-use invitation token and a safe return path in its URL fragment. When opened on another device, the verification page saves that invitation context locally before sending the invitee to sign in. Existing users sign in with their existing password. If the verification email is resent without invitation context, the invitee can reopen the original invitation email.

Invitation and team events, plus successful ticket execution actions, are audited; queue/service configuration changes are audited through best-effort post-mutation writes. Build checks do not exercise the invitation flow against a live database or email provider. Do not run the owner compatibility migration against production without a planned deployment and backup.
