# QueueLess realtime deployment notes

The current Socket.IO implementation is intended for a single backend process. Room membership, subscription limits, event deduplication and authentication attempt limits are held in process memory. MongoDB remains the authoritative store, and clients recover missed notifications by refetching REST data after reconnect and through periodic polling.

To run multiple backend instances, deployment work is required:

- Add the official Socket.IO Redis adapter so room broadcasts reach sockets connected to every instance.
- Configure the load balancer for WebSocket upgrades and sticky sessions while Engine.IO long polling is enabled.
- Move subscription and authentication rate limits to a shared store.
- Move event deduplication to a shared store with atomic reservations.
- Publish events to all instances through the adapter or a shared event transport.
- Ensure session revocation reaches every instance, for example through shared pub/sub.
- Add a transactional outbox if domain notifications must survive process crashes between MongoDB commit and Socket.IO publication.
- Monitor adapter health, queue depth, connection counts and publish failures.

Redis is not a required dependency for the current single-instance setup. Socket.IO notifications are best-effort; the API response and MongoDB write remain authoritative.
