import Fastify, { type FastifyRequest } from "fastify";
import {
  type ApiError,
  capabilitiesSchema,
  healthSchema,
} from "@orbit/contracts";

export type AuthenticatedPrincipal = { readonly id: string };
export type AuthGuard = (
  request: FastifyRequest,
) => Promise<AuthenticatedPrincipal | null>;

const denyAccess: AuthGuard = async () => null;

export function createApp(port: number, authenticate: AuthGuard = denyAccess) {
  const app = Fastify({ logger: false, trustProxy: false });

  function error(
    code: ApiError["code"],
    message: string,
    requestId: string,
  ): ApiError {
    return { code, message, request_id: requestId };
  }

  app.addHook("onRequest", async (request, reply) => {
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'",
    );
    const host = request.headers.host;
    if (
      (host !== `127.0.0.1:${port}` &&
        !(port === 80 && host === "127.0.0.1")) ||
      request.headers["x-forwarded-host"]
    ) {
      return reply
        .code(403)
        .send(error("invalid_host", "Invalid host", request.id));
    }
  });

  app.get("/health", async () =>
    healthSchema.parse({ status: "ok", version: "0.1.0" }),
  );

  app.get("/api/v1/capabilities", async (request, reply) => {
    const principal = await authenticate(request);
    if (!principal) {
      return reply
        .code(401)
        .send(error("unauthorized", "Authentication required", request.id));
    }
    return capabilitiesSchema.parse({
      providers: [
        { id: "fake", name: "Fake provider", availability: "demo_unavailable" },
      ],
    });
  });

  app.setNotFoundHandler((request, reply) =>
    reply.code(404).send(error("not_found", "Not found", request.id)),
  );
  app.setErrorHandler((_error, request, reply) =>
    reply
      .code(500)
      .send(error("internal_error", "Internal server error", request.id)),
  );
  return app;
}
