import { describe, it, expect } from "vitest";
import { loadConfig } from "../src/config.js";

describe("loadConfig", () => {
  it("carga valores válidos", () => {
    const cfg = loadConfig({
      FORTGATE_API_KEY: "test-key",
      FORTGATE_BASE_URL: "https://sandbox.api.fortgate.id",
    } as NodeJS.ProcessEnv);
    expect(cfg.apiKey).toBe("test-key");
    expect(cfg.baseUrl).toBe("https://sandbox.api.fortgate.id");
  });

  it("falla si falta la API key", () => {
    expect(() => loadConfig({} as NodeJS.ProcessEnv)).toThrow();
  });
});
