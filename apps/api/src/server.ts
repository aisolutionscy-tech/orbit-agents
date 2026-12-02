import { createApp } from "./app";
import { loadConfig } from "./config";

const config = loadConfig();
await createApp(config.port).listen({
  host: config.host,
  port: config.port,
});
