import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("acordarApi", () => {
  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("{}"))));
    vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "false");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("chama o /health da API uma vez e nao repete dentro de 5 minutos", async () => {
    const { acordarApi } = await import("./acordar-api");
    acordarApi();
    acordarApi();

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String((fetch as ReturnType<typeof vi.fn>).mock.calls[0][0])).toMatch(/\/health$/);
  });

  it("ignora falha de rede sem lancar erro", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("rede"))));
    const { acordarApi } = await import("./acordar-api");

    expect(() => acordarApi()).not.toThrow();
  });

  it("nao chama a API com os dados de apoio locais ligados", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MOCKS", "true");
    const { acordarApi } = await import("./acordar-api");
    acordarApi();

    expect(fetch).not.toHaveBeenCalled();
  });
});
