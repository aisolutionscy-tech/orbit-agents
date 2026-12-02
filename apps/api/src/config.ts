import { isAbsolute, parse, resolve, win32 } from "node:path";
import { z } from "zod";

const allowedOrbitKeys = new Set([
  "ORBIT_DATA_DIR",
  "ORBIT_DEPLOYMENT_PROFILE",
  "ORBIT_HOST",
]);

const portSchema = z
  .string()
  .regex(/^[0-9]+$/, "must contain only decimal digits")
  .transform(Number)
  .pipe(z.number().int().min(1).max(65_535));

const dataDirectorySchema = z.string().superRefine((value, context) => {
  if (
    value.includes("\0") ||
    (!isAbsolute(value) && !win32.isAbsolute(value))
  ) {
    context.addIssue({
      code: "custom",
      message: "must be an absolute non-root path",
    });
    return;
  }

  const usesWindowsPath = !isAbsolute(value) && win32.isAbsolute(value);
  const root = usesWindowsPath ? win32.parse(value).root : parse(value).root;
  const normalized = usesWindowsPath ? win32.normalize(value) : resolve(value);
  if (normalized === root) {
    context.addIssue({
      code: "custom",
      message: "must not be a filesystem root",
    });
  }
});

const environmentSchema = z
  .object({
    ORBIT_DATA_DIR: dataDirectorySchema,
    ORBIT_DEPLOYMENT_PROFILE: z.literal("local-loopback"),
    ORBIT_HOST: z.literal("127.0.0.1"),
    PORT: portSchema,
  })
  .strict();

export type AppConfig = Readonly<{
  dataDirectory: string;
  deploymentProfile: "local-loopback";
  host: "127.0.0.1";
  port: number;
}>;

export class ConfigurationError extends Error {
  override readonly name = "ConfigurationError";
}

export function loadConfig(
  environment: NodeJS.ProcessEnv = process.env,
  workingDirectory = process.cwd(),
): AppConfig {
  const unknownKeys = Object.keys(environment)
    .filter((key) => key.startsWith("ORBIT_") && !allowedOrbitKeys.has(key))
    .sort();
  if (unknownKeys.length > 0) {
    throw new ConfigurationError(
      `Unknown Orbit configuration: ${unknownKeys.join(", ")}`,
    );
  }

  const parsed = environmentSchema.safeParse({
    ORBIT_DATA_DIR:
      environment.ORBIT_DATA_DIR ?? resolve(workingDirectory, ".orbit-data"),
    ORBIT_DEPLOYMENT_PROFILE:
      environment.ORBIT_DEPLOYMENT_PROFILE ?? "local-loopback",
    ORBIT_HOST: environment.ORBIT_HOST ?? "127.0.0.1",
    PORT: environment.PORT ?? "3000",
  });
  if (!parsed.success) {
    const fields = [
      ...new Set(parsed.error.issues.map((issue) => issue.path[0])),
    ]
      .filter((field): field is string => typeof field === "string")
      .sort();
    throw new ConfigurationError(
      `Invalid Orbit configuration${fields.length > 0 ? `: ${fields.join(", ")}` : ""}`,
    );
  }

  return Object.freeze({
    dataDirectory: parsed.data.ORBIT_DATA_DIR,
    deploymentProfile: parsed.data.ORBIT_DEPLOYMENT_PROFILE,
    host: parsed.data.ORBIT_HOST,
    port: parsed.data.PORT,
  });
}
