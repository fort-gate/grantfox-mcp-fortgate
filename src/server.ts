import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ping, pingInputSchema } from "./tools/ping.js";

/**
 * Construye y registra el server MCP y todas sus tools.
 * Regla de oro: cada tool nueva se registra aquí con un solo bloque `registerTool`.
 */
export function createServer(): McpServer {
  const server = new McpServer({
    name: "fortgate-mcp",
    version: "0.1.0",
  });

  server.registerTool(
    "ping",
    {
      description: "Comprueba que el server de Fortgate responde.",
      inputSchema: pingInputSchema.shape,
    },
    async (args) => ping(args),
  );

  // Próximas tools (fullstack): start_kyc, get_kyc_status, verify_credential...

  return server;
}
