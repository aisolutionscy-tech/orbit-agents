import { describe, expect, it } from "vitest";
import {
  apiErrorSchema,
  capabilitiesSchema,
  healthSchema,
} from "@orbit/contracts";
import { createApp } from "./app";

const host = { host: "127.0.0.1:3000" };

describe("API boundary", () => {
  it("exposes only minimal liveness", async () => {
    const app = createApp(3000);
    const response = await app.inject({ url: "/health", headers: host });
    expect(response.statusCode).toBe(200);
    expect(healthSchema.parse(response.json())).toEqual({
      status: "ok",
      version: "0.1.0",
    });
    await app.close();
  });

  it("denies capabilities by default regardless of credentials or headers", async () => {
    const app = createApp(3000);
    const response = await app.inject({
      url: "/api/v1/capabilities",
      headers: { ...host, authorization: "******", "x-user": "test" },
    });
    expect(response.statusCode).toBe(401);
    expect(apiErrorSchema.parse(response.json()).code).toBe("unauthorized");
    await app.close();
  });

  it("returns shared capabilities only with an injected principal", async () => {
    const app = createApp(3000, async () => ({ id: "test" }));
    const response = await app.inject({
      url: "/api/v1/capabilities",
      headers: host,
    });
    expect(response.statusCode).toBe(200);
    expect(
      capabilitiesSchema.parse(response.json()).providers[0]?.availability,
    ).toBe("demo_unavailable");
    await app.close();
  });

  it.each(["localhost:3000", "evil.example:3000", "127.0.0.1:3001"])(
    "rejects untrusted host %s",
    async (badHost) => {
      const app = createApp(3000);
      const response = await app.inject({
        url: "/health",
        headers: { host: badHost },
      });
      expect(response.statusCode).toBe(403);
      expect(apiErrorSchema.parse(response.json()).code).toBe("invalid_host");
      await app.close();
    },
  );

  it("accepts a portless loopback Host only on the HTTP default port", async () => {
    const defaultPort = createApp(80);
    const otherPort = createApp(3000);
    const headers = { host: "127.0.0.1" };
    expect(
      (await defaultPort.inject({ url: "/health", headers })).statusCode,
    ).toBe(200);
    expect(
      (await otherPort.inject({ url: "/health", headers })).statusCode,
    ).toBe(403);
    await defaultPort.close();
    await otherPort.close();
  });

  it("rejects forwarded hosts and uses a typed not-found response", async () => {
    const app = createApp(3000);
    expect(
      (
        await app.inject({
          url: "/health",
          headers: { ...host, "x-forwarded-host": "evil" },
        })
      ).statusCode,
    ).toBe(403);
    const response = await app.inject({ url: "/missing", headers: host });
    expect(response.statusCode).toBe(404);
    expect(apiErrorSchema.parse(response.json()).code).toBe("not_found");
    await app.close();
  });

  it("does not expose errors raised by a guard", async () => {
    const app = createApp(3000, async () => {
      throw new Error("private detail");
    });
    const response = await app.inject({
      url: "/api/v1/capabilities",
      headers: host,
    });
    expect(response.statusCode).toBe(500);
    expect(apiErrorSchema.parse(response.json()).message).toBe(
      "Internal server error",
    );
    await app.close();
  });
});
