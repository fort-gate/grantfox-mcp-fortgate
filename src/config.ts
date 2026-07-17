import { z } from "zod";

/**
 * Esquema y carga de la configuración por variables de entorno.
 * Mantener aquí toda validación de env asegura fallos tempranos y legibles.
 */
const configSchema = z.object({
  apiKey: z.string().min(1, "FORTGATE_API_KEY es requerida"),
  baseUrl: z.string().url().default("https://sandbox.api.fortgate.id"),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return configSchema.parse({
    apiKey: env.FORTGATE_API_KEY ?? "",
    baseUrl: env.FORTGATE_BASE_URL ?? "https://sandbox.api.fortgate.id",
  });
}
