import { z } from "zod";
import { textResult, type ToolResult } from "../types.js";

/**
 * Tool de ejemplo / smoke test: confirma que el server responde.
 * Sirve como patrón "una herramienta por archivo" a copiar para las tools reales.
 */
export const pingInputSchema = z.object({
  message: z.string().optional().describe("Mensaje opcional a devolver."),
});

export type PingInput = z.infer<typeof pingInputSchema>;

export function ping(input: PingInput): ToolResult {
  const suffix = input.message ? `: ${input.message}` : "";
  return textResult(`pong${suffix}`);
}
