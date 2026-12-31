import assert from "node:assert/strict";
import test from "node:test";
import { ROLE_PERMISSIONS, TEAM_PERMISSIONS } from "./team.constants";

test("owner receives every declared business permission", () => {
  assert.deepEqual(new Set(ROLE_PERMISSIONS.OWNER), new Set(Object.values(TEAM_PERMISSIONS)));
});

test("manager can operate and report but cannot change roles or remove members", () => {
  assert.ok(ROLE_PERMISSIONS.MANAGER.includes("queues.execute"));
  assert.ok(ROLE_PERMISSIONS.MANAGER.includes("analytics.read"));
  assert.ok(!ROLE_PERMISSIONS.MANAGER.includes("team.roles.manage"));
  assert.ok(!ROLE_PERMISSIONS.MANAGER.includes("team.remove"));
});

test("staff is operational while viewer is read-only and neither can view analytics", () => {
  assert.ok(ROLE_PERMISSIONS.STAFF.includes("tickets.call"));
  assert.ok(ROLE_PERMISSIONS.STAFF.includes("customers.read"));
  assert.ok(!ROLE_PERMISSIONS.STAFF.includes("analytics.read"));
  assert.ok(!ROLE_PERMISSIONS.VIEWER.includes("tickets.call"));
  assert.ok(!ROLE_PERMISSIONS.VIEWER.includes("queues.update"));
  assert.ok(ROLE_PERMISSIONS.VIEWER.includes("queues.read"));
});
