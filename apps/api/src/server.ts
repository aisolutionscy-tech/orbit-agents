import { createApp } from "./app";

const value = process.env.PORT || "3000";
if (!/^[0-9]+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}
const port = Number(value);
await createApp(port).listen({ host: "127.0.0.1", port });
