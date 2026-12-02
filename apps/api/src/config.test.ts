import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ConfigurationError, loadConfig } from "./config";

describe("runtime configuration", () => {
  it("loads fail-closed loopback defaults without provider credentials", () => {
    expect(loadConfig({}, "/opt/orbit-agents")).toEqual({
      dataDirectory: resolve("/opt/orbit-agents", ".orbit-data"),
      deploymentProfile: "local-loopback",
      host: "127.0.0.1",
      port: 3000,
    });
  });

  it("accepts an explicit Windows data directory", () => {
    expect(
      loadConfig({ ORBIT_DATA_DIR: "C:\\OrbitAgents\\data" }),
    ).toMatchObject({ dataDirectory: "C:\\OrbitAgents\\data" });
  });

  it.each([
    [{ ORBIT_DEPLOYMENT_PROFILE: "public" }, "ORBIT_DEPLOYMENT_PROFILE"],
    [{ ORBIT_HOST: "0.0.0.0" }, "ORBIT_HOST"],
    [{ PORT: "0" }, "PORT"],
    [{ PORT: "3000.5" }, "PORT"],
    [{ ORBIT_DATA_DIR: "relative/data" }, "ORBIT_DATA_DIR"],
    [{ ORBIT_DATA_DIR: "/" }, "ORBIT_DATA_DIR"],
    [{ ORBIT_DATA_DIR: "C:\\" }, "ORBIT_DATA_DIR"],
  ])("rejects unsafe configuration %#", (environment, field) => {
    expect(() => loadConfig(environment)).toThrowError(ConfigurationError);
    expect(() => loadConfig(environment)).toThrowError(field);
  });

  it("rejects unknown Orbit keys without exposing their values", () => {
    const read = () => loadConfig({ ORBIT_OPENAI_KEY: "secret-value" });
    expect(read).toThrowError("Unknown Orbit configuration: ORBIT_OPENAI_KEY");
    expect(read).not.toThrowError("secret-value");
  });
});
