import { useEffect, useLayoutEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

describe("useLayoutEffect", () => {
  // clear the module cache after each test
  afterEach(vi.resetModules);

  it("imports React.useLayoutEffect on the client", async () => {
    expect((await import("../../../src/client/hooks/useLayoutEffect")).default).toBe(useLayoutEffect);
  });

  it("imports React.useEffect on the server", async () => {
    const globalWindow = globalThis.window;
    globalThis.window = undefined as unknown as typeof globalThis.window;

    expect((await import("../../../src/client/hooks/useLayoutEffect")).default).toBe(useEffect);

    globalThis.window = globalWindow;
  });
});
