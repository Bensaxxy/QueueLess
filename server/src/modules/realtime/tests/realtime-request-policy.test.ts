import assert from "node:assert/strict";
import test from "node:test";

import { isRealtimeRequestAllowed } from "../realtime-request-policy";

const allowedOrigins = new Set([
  "https://queueless-sage.vercel.app",
]);

const request = (
  options: {
    origin?: string;
    cookie?: string;
    method?: string;
    url?: string;
  } = {},
) => ({
  headers: {
    origin: options.origin,
    cookie: options.cookie,
  },
  method: options.method ?? "GET",
  url: options.url ?? "/socket.io/?EIO=4&transport=polling",
});

test("accepts an allowed browser origin", () => {
  assert.equal(
    isRealtimeRequestAllowed(
      request({ origin: "https://queueless-sage.vercel.app" }),
      allowedOrigins,
    ),
    true,
  );
});

test("rejects an unlisted browser origin", () => {
  assert.equal(
    isRealtimeRequestAllowed(
      request({ origin: "https://attacker.example" }),
      allowedOrigins,
    ),
    false,
  );
});

test("accepts the originless initial polling GET used by same-origin browsers", () => {
  assert.equal(
    isRealtimeRequestAllowed(
      request({ cookie: "queueless_access_token=token" }),
      allowedOrigins,
    ),
    true,
  );
});

test("rejects an originless websocket handshake carrying the access cookie", () => {
  assert.equal(
    isRealtimeRequestAllowed(
      request({
        cookie: "queueless_access_token=token",
        url: "/socket.io/?EIO=4&transport=websocket",
      }),
      allowedOrigins,
    ),
    false,
  );
});

test("continues to accept unauthenticated Engine.IO polling setup", () => {
  assert.equal(
    isRealtimeRequestAllowed(request(), allowedOrigins),
    true,
  );
});
