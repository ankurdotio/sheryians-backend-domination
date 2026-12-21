import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

test("/me uses verified access claims without connecting to MongoDB", async (t) => {
  const accessSecret = randomBytes(32).toString("hex");
  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/advance_auth";
  process.env.ACCESS_TOKEN_SECRET = accessSecret;
  process.env.REFRESH_TOKEN_SECRET = randomBytes(32).toString("hex");
  mongoose.set("bufferCommands", false);

  const { app } = await import("../src/app.js");
  const { signTokenPair } = await import("../src/utils/jwt.js");
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");

  const user = { id: new mongoose.Types.ObjectId().toString(), name: "Sam Lee", email: "sam@example.com" };
  const { accessToken } = signTokenPair(user);
  const profile = (token: string) => fetch(`http://127.0.0.1:${address.port}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const response = await profile(accessToken);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    success: true,
    message: "Profile retrieved",
    data: { user },
  });

  const invalidClaims = jwt.sign({ id: user.id, email: user.email }, accessSecret, { expiresIn: "15m" });
  assert.equal((await profile(invalidClaims)).status, 401);
});
