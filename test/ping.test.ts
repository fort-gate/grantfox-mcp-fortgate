import { describe, it, expect } from "vitest";
import { ping } from "../src/tools/ping.js";

describe("ping", () => {
  it("devuelve pong sin mensaje", () => {
    const res = ping({});
    expect(res.content[0].text).toBe("pong");
    expect(res.isError).toBe(false);
  });

  it("incluye el mensaje cuando se pasa", () => {
    const res = ping({ message: "hola" });
    expect(res.content[0].text).toBe("pong: hola");
  });
});
