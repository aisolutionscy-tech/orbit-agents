import { z } from "zod";

export const healthSchema = z
  .object({
    status: z.literal("ok"),
    version: z.literal("0.1.0"),
  })
  .strict();

export const providerMetadataSchema = z
  .object({
    id: z.literal("fake"),
    name: z.literal("Fake provider"),
    availability: z.literal("demo_unavailable"),
  })
  .strict();

export const capabilitiesSchema = z
  .object({
    providers: z.array(providerMetadataSchema),
  })
  .strict();

export const apiErrorSchema = z
  .object({
    code: z.enum([
      "unauthorized",
      "invalid_host",
      "not_found",
      "internal_error",
    ]),
    message: z.string(),
    request_id: z.string(),
  })
  .strict();

export type Capabilities = z.infer<typeof capabilitiesSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
