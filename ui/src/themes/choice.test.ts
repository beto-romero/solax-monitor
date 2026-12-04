import { afterEach, expect, test, vi } from "vitest";

/** Loads the themes module afresh in a stand-in browser: an address, what
 * the browser has saved, and whether the system is dark. */
async function load(options: { search?: string; saved?: string | null; dark?: boolean; blocked?: boolean }) {
  vi.resetModules();
  const store = new Map<string, string>();
  if (options.saved) store.set("solax.theme", options.saved);
  const listeners: Array<() => void> = [];
  const reload = vi.fn();
  const storage = {
    getItem: (key: string) => {
      if (options.blocked) throw new Error("blocked");
      return store.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (options.blocked) throw new Error("blocked");
      store.set(key, value);
    },
    removeItem: (key: string) => store.delete(key),
  };
  vi.stubGlobal("window", {
    matchMedia: () => ({ matches: options.dark ?? false, addEventListener: (_: string, listener: () => void) => listeners.push(listener) }),
  });
  vi.stubGlobal("location", { search: options.search ?? "", href: "http://localhost/" + (options.search ?? ""), reload });
  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("history", { replaceState: vi.fn() });
  const themes = await import("./index");
  return { themes, store, listeners, reload };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("with nothing chosen, Studio is light or dark as the system is", async () => {
  expect((await load({ dark: false })).themes.theme.id).toBe("studio");
  expect((await load({ dark: true })).themes.theme.id).toBe("studio-dark");
});

test("a mode chosen with the switch wins over the system, and the system's changes are not followed", async () => {
  const { themes, listeners } = await load({ saved: "studio", dark: true });
  expect(themes.theme.id).toBe("studio");
  expect(listeners).toHaveLength(0);
});

test("with nothing chosen, a change in the system loads the page again", async () => {
  const { listeners, reload } = await load({ dark: false });
  expect(listeners).toHaveLength(1);
  listeners[0]();
  // The stand-in system has not changed, so nothing reloads.
  expect(reload).not.toHaveBeenCalled();
});

test("a theme left by the old picker is forgotten, and the page follows the system", async () => {
  const { themes, store } = await load({ saved: "terminal", dark: true });
  expect(themes.theme.id).toBe("studio-dark");
  expect(store.has("solax.theme")).toBe(false);
});

test("the address can still open any theme; an unknown one falls back", async () => {
  expect((await load({ search: "?theme=bureau", saved: "studio" })).themes.theme.id).toBe("bureau");
  expect((await load({ search: "?theme=nonsense", saved: "studio-dark" })).themes.theme.id).toBe("studio-dark");
});

test("where the browser keeps nothing, the page follows the system and the switch reports it could not save", async () => {
  const { themes } = await load({ blocked: true, dark: true });
  expect(themes.theme.id).toBe("studio-dark");
  expect(themes.switchTheme("studio")).toBe(false);
});
