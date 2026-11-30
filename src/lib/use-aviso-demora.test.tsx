import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAvisoDemora } from "./use-aviso-demora";

describe("useAvisoDemora", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("so avisa depois do limite e some quando o envio termina", () => {
    const { result, rerender } = renderHook(({ enviando }) => useAvisoDemora(enviando, 6000), {
      initialProps: { enviando: false },
    });
    expect(result.current).toBe(false);

    rerender({ enviando: true });
    act(() => vi.advanceTimersByTime(5999));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);

    rerender({ enviando: false });
    expect(result.current).toBe(false);
  });

  it("nao avisa se o envio termina antes do limite", () => {
    const { result, rerender } = renderHook(({ enviando }) => useAvisoDemora(enviando, 6000), {
      initialProps: { enviando: true },
    });
    act(() => vi.advanceTimersByTime(3000));
    rerender({ enviando: false });
    act(() => vi.advanceTimersByTime(10000));

    expect(result.current).toBe(false);
  });
});
