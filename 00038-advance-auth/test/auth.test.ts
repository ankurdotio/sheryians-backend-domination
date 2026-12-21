import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { once } from "node:events";
import type { Server } from "node:http";
import { after, before, test } from "node:test";
import mongoose from "mongoose";

const mongoUri = process.env.TEST_MONGODB_URI;
if (!mongoUri) throw new Error("Set TEST_MONGODB_URI to a local test MongoDB instance");

process.env.NODE_ENV = "production";
process.env.MONGODB_URI = mongoUri;
process.env.ACCESS_TOKEN_SECRET = randomBytes(32).toString("hex");
process.env.REFRESH_TOKEN_SECRET = randomBytes(32).toString("hex");

let server: Server | undefined;
let baseUrl: string;

before(async () => {
  const { app } = await import("../src/app.js");
  await mongoose.connect(mongoUri, {
    dbName: `advance_auth_test_${randomUUID().replaceAll("-", "")}`,
    serverSelectionTimeoutMS: 5000,
  });
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  baseUrl = `http://127.0.0.1:${address.port}/api/v1/auth`;
});

after(async () => {
  try {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => error ? reject(error) : resolve());
      });
    }
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  } finally {
    await mongoose.disconnect();
  }
});

function post(path: string, body?: object, cookie?: string) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(cookie && { Cookie: cookie }),
    },
    body: body && JSON.stringify(body),
  });
}

function sessionCookie(response: Response): string {
  const header = response.headers.get("set-cookie");
  assert(header);
  assert.match(header, /^refreshToken=[^;]+; Max-Age=604800;/);
  assert.match(header, /; Path=\/api\/v1\/auth;/);
  assert.match(header, /; HttpOnly\b/);
  assert.match(header, /; Secure\b/);
  assert.match(header, /; SameSite=Strict\b/);
  return header.split(";")[0];
}

test("registers and refreshes with cookie-only tokens that logout cannot revoke", async () => {
  const input = { name: "  Test User  ", email: "Test.User@example.com", password: "example1password" };
  const registration = await post("/register", input);
  assert.equal(registration.status, 201);
  const registrationCookie = sessionCookie(registration);
  const registered = await registration.json();
  const user = { id: registered.data.user.id, name: "Test User", email: "test.user@example.com" };
  assert.deepEqual(registered, {
    success: true,
    message: "Registration successful",
    data: { user, accessToken: registered.data.accessToken },
  });
  const { UserModel } = await import("../src/models/user.model.js");
  assert.equal(UserModel.schema.path("refreshToken"), undefined);
  const storedUser = await UserModel.collection.findOne({ _id: new mongoose.Types.ObjectId(user.id) });
  assert(storedUser);
  assert.equal(Object.hasOwn(storedUser, "refreshToken"), false);

  const duplicate = await post("/register", input);
  assert.equal(duplicate.status, 409);
  assert.deepEqual(await duplicate.json(), {
    success: false,
    message: "Email already registered",
    errors: [{ field: "email", message: "Email already registered" }],
  });

  const signedIn = await post("/login", { email: input.email, password: input.password });
  assert.equal(signedIn.status, 200);
  const cookie = sessionCookie(signedIn);
  const { data: { accessToken } } = await signedIn.json();

  const wrongTokenType = await fetch(`${baseUrl}/me`, {
    headers: { Authorization: `Bearer ${cookie.slice("refreshToken=".length)}` },
  });
  assert.equal(wrongTokenType.status, 401);
  assert.equal((await post("/refresh", undefined, `refreshToken=${accessToken}`)).status, 401);
  assert.equal((await post("/refresh", undefined, registrationCookie)).status, 200);
  const results = await Promise.all([post("/refresh", undefined, cookie), post("/refresh", undefined, cookie)]);
  assert.deepEqual(results.map(({ status }) => status), [200, 200]);
  const winner = results.find(({ status }) => status === 200);
  assert(winner);
  const rotatedCookie = sessionCookie(winner);
  assert.notEqual(rotatedCookie, cookie);
  const { data: { accessToken: rotatedAccessToken } } = await winner.json();
  assert.notEqual(rotatedAccessToken, accessToken);

  assert.equal((await post("/logout", undefined, cookie)).status, 200);
  const profile = await fetch(`${baseUrl}/me`, { headers: { Authorization: `Bearer ${rotatedAccessToken}` } });
  assert.equal(profile.status, 200);
  assert.deepEqual(await profile.json(), { success: true, message: "Profile retrieved", data: { user } });

  const logout = await post("/logout", undefined, rotatedCookie);
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie") ?? "", /^refreshToken=; Path=\/api\/v1\/auth;/);
  assert.deepEqual(await logout.json(), { success: true, message: "Logout successful", data: {} });
  assert.equal((await post("/refresh", undefined, rotatedCookie)).status, 200);
  const refreshedUser = await UserModel.collection.findOne({ _id: new mongoose.Types.ObjectId(user.id) });
  assert(refreshedUser);
  assert.equal(Object.hasOwn(refreshedUser, "refreshToken"), false);
});

test("rejects invalid credentials, inputs, and missing tokens with the failure envelope", async () => {
  const email = "other.user@example.com";
  assert.equal((await post("/register", { name: "Other User", email, password: "example1password" })).status, 201);

  for (const credentials of [
    { email: "nobody@example.com", password: "notmypassword1" },
    { email, password: "wrongpassword1" },
    { email: "not-an-email", password: "" },
  ]) {
    const response = await post("/login", credentials);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { success: false, message: "Invalid credentials", errors: [] });
  }

  const response = await post("/register", {
    name: "Valid Name", email: "invalid", password: `a1${"é".repeat(36)}`,
  });
  assert.equal(response.status, 422);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Validation failed",
    errors: [
      { field: "email", message: "Enter a valid email address" },
      { field: "password", message: "Password must not exceed 72 bytes" },
    ],
  });

  const profile = await fetch(`${baseUrl}/me`);
  assert.equal(profile.status, 401);
  assert.deepEqual(await profile.json(), { success: false, message: "Access token required", errors: [] });

  const missingRefresh = await post("/refresh");
  assert.equal(missingRefresh.status, 401);
  assert.deepEqual(await missingRefresh.json(), {
    success: false, message: "Refresh token required", errors: [],
  });
  const invalidRefresh = await post("/refresh", undefined, "refreshToken=invalid");
  assert.equal(invalidRefresh.status, 401);

  const { signTokenPair } = await import("../src/utils/jwt.js");
  const { refreshToken } = signTokenPair({
    id: new mongoose.Types.ObjectId().toString(), name: "Deleted User", email: "deleted@example.com",
  });
  const deletedUser = await post("/refresh", undefined, `refreshToken=${refreshToken}`);
  assert.equal(deletedUser.status, 401);
  assert.deepEqual(await deletedUser.json(), {
    success: false, message: "Invalid refresh session", errors: [],
  });
});
