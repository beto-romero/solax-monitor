import type { Context } from "../app/context";
import type { AppState } from "../app/state";

/** The colours and lettering the charts draw with; a canvas reads no CSS. */
export interface ChartInk {
  solar: string;
  grid: string;
  inverter: string;
  spare: string;
  heat: string;
  text: string;
  muted: string;
  faint: string;
  hairline: string;
  gridline: string;
  surface: string;
  /** Anything before the size in a CSS font, such as "700 condensed". */
  fontStyle: string;
  fontFamily: string;
  /** Crosses where the grid lines meet, in place of the lines. */
  crosses: boolean;
  /** The crosses' own colour; the faint ink, softened, when left out. */
  cross?: string;
  /** Time labels alone under the plot: no tick marks over them and no date
   * under the first, for a theme whose day picker already names the day. */
  bareTimeAxis?: boolean;
  /** Month and Year bars as rounded columns filled from one colour at the
   * floor of the chart to another at its top, over dashed lines. */
  columns?: { from: string; to: string };
}

/** What a theme adds to the page beyond its styles. */
export interface ThemeModule {
  mount?(home: HTMLElement, context: Context, state: AppState): void;
}

export interface Theme {
  id: string;
  name: string;
  scheme: "dark" | "light";
  ink: ChartInk;
  /** Brings in the theme's styles and instruments, only once it is chosen. */
  load(): Promise<ThemeModule>;
}

const STANDARD: Theme = {
  id: "standard",
  name: "Standard",
  scheme: "dark",
  ink: {
    solar: "#ffc24d",
    grid: "#4fd6c8",
    inverter: "#ff8f4c",
    spare: "#b8a6ff",
    heat: "#ff8f4c",
    text: "#f4f4f4",
    muted: "#a3a3a3",
    faint: "#8a8a8a",
    hairline: "#262626",
    gridline: "#1b1b1b",
    surface: "#0e0e0e",
    fontStyle: "",
    fontFamily: "Inter, system-ui, sans-serif",
    crosses: false,
  },
  load: () => Promise.resolve({}),
};

const COMMAND: Theme = {
  id: "command",
  name: "Command",
  scheme: "dark",
  ink: {
    solar: "#7df59a",
    grid: "#5fc8ff",
    inverter: "#ffb04a",
    spare: "#d9d2ff",
    heat: "#ff4334",
    text: "#ffd9a8",
    muted: "#e08a2e",
    faint: "#c47a2c",
    hairline: "#6b3d10",
    gridline: "#2a1a08",
    surface: "#050403",
    fontStyle: "700 condensed",
    fontFamily: '"Helvetica Neue", "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif',
    crosses: true,
  },
  load: () => import("./command"),
};

const BUREAU: Theme = {
  id: "bureau",
  name: "Bureau",
  scheme: "dark",
  ink: {
    solar: "#9fe8ff",
    grid: "#7fb0ff",
    inverter: "#ffd08a",
    spare: "#c9b8ff",
    heat: "#ff8f7a",
    text: "#d8f4ff",
    muted: "#8fc4dc",
    faint: "#78a9c4",
    hairline: "#1f4f78",
    gridline: "#0d2b47",
    surface: "#061a30",
    fontStyle: "",
    fontFamily: 'ui-monospace, Menlo, Consolas, "Liberation Mono", monospace',
    crosses: true,
  },
  load: () => import("./bureau"),
};

const BRIDGE: Theme = {
  id: "bridge",
  name: "Bridge",
  scheme: "dark",
  ink: {
    solar: "#ffd27a",
    grid: "#7fd8c0",
    inverter: "#ff9a76",
    spare: "#a9b8ff",
    heat: "#ff5d5d",
    text: "#fbeedd",
    muted: "#c9b7d8",
    faint: "#a697b8",
    hairline: "#4a3f5c",
    gridline: "#241d30",
    surface: "#0b0810",
    fontStyle: "600",
    fontFamily: '"Avenir Next Condensed", "Arial Narrow", "Liberation Sans Narrow", sans-serif',
    crosses: false,
  },
  load: () => import("./bridge"),
};

const PHOSPHOR: Theme = {
  id: "phosphor",
  name: "Phosphor",
  scheme: "dark",
  ink: {
    solar: "#8dff7a",
    grid: "#c8ff5c",
    inverter: "#ffc04d",
    spare: "#5ce0b0",
    heat: "#ff8a3d",
    text: "#c9ffbf",
    muted: "#6fd463",
    faint: "#55b04c",
    hairline: "#1f5a1c",
    gridline: "#0d2a0c",
    surface: "#041004",
    fontStyle: "",
    fontFamily: 'ui-monospace, Menlo, Consolas, "Liberation Mono", monospace',
    crosses: false,
  },
  load: () => import("./phosphor"),
};

const DAYLIGHT: Theme = {
  id: "daylight",
  name: "Daylight",
  scheme: "light",
  ink: {
    solar: "#a86500",
    grid: "#0a7085",
    inverter: "#b83a10",
    spare: "#5f48c4",
    heat: "#c9281c",
    text: "#0f1f3d",
    muted: "#40506e",
    faint: "#55637f",
    hairline: "#c5d0e0",
    gridline: "#e2e9f2",
    surface: "#ffffff",
    fontStyle: "",
    fontFamily: '"Helvetica Neue", Arial, sans-serif',
    crosses: false,
  },
  load: () => import("./daylight"),
};

const SPECTRUM: Theme = {
  id: "spectrum",
  name: "Spectrum",
  scheme: "light",
  ink: {
    solar: "#c2185b",
    grid: "#1f5fd0",
    inverter: "#b54708",
    spare: "#6d3fd6",
    heat: "#d11a2a",
    text: "#141416",
    muted: "#55555c",
    faint: "#66666e",
    hairline: "#dcdce2",
    gridline: "#ededf1",
    surface: "#ffffff",
    fontStyle: "",
    fontFamily: '"Avenir Next", Avenir, "Segoe UI", sans-serif',
    crosses: false,
  },
  load: () => import("./spectrum"),
};

const SOFT: Theme = {
  id: "soft",
  name: "Soft",
  scheme: "light",
  ink: {
    solar: "#9a6400",
    grid: "#0b6f93",
    inverter: "#b5400f",
    spare: "#5c55b8",
    heat: "#c9281c",
    text: "#26313a",
    muted: "#4a5761",
    faint: "#55626c",
    hairline: "#c2ccd2",
    gridline: "#d5dde1",
    surface: "#e3e9ec",
    fontStyle: "",
    fontFamily: 'ui-rounded, "SF Pro Rounded", "Segoe UI", system-ui, sans-serif',
    crosses: false,
  },
  load: () => import("./soft"),
};

const TERMINAL: Theme = {
  id: "terminal",
  name: "Terminal",
  scheme: "dark",
  ink: {
    solar: "#ffff55",
    grid: "#55ffff",
    inverter: "#ffaa33",
    spare: "#ff77ff",
    heat: "#ff6b6b",
    text: "#f2f2f2",
    muted: "#b8b8b8",
    faint: "#a0a0a0",
    hairline: "#7a7a7a",
    gridline: "#262626",
    surface: "#000000",
    fontStyle: "",
    fontFamily: 'ui-monospace, Menlo, Consolas, "Liberation Mono", monospace',
    crosses: false,
  },
  load: () => import("./terminal"),
};

const STUDIO: Theme = {
  id: "studio",
  name: "Studio",
  scheme: "light",
  ink: {
    solar: "#f5c515",
    grid: "#48bfff",
    inverter: "#fd9f68",
    spare: "#9747ff",
    heat: "#fd9f68",
    text: "#000000",
    muted: "#6b6b6b",
    faint: "#a3a3a3",
    hairline: "#c7c7c7",
    // Lines a touch lighter than the card, under darker crosses.
    gridline: "#f1f1f1",
    cross: "#c5c5c5",
    surface: "#ececec",
    fontStyle: "",
    fontFamily: 'Nunito, "Avenir Next", "Segoe UI", system-ui, sans-serif',
    crosses: true,
    bareTimeAxis: true,
    // The limit bar's sweep, sun to sky.
    columns: { from: "#f5d85e", to: "#8dd7ff" },
  },
  load: () => import("./studio"),
};

// Studio at night: the same rules over the dark set of its tokens.
const STUDIO_DARK: Theme = {
  id: "studio-dark",
  name: "Studio Dark",
  scheme: "dark",
  ink: {
    ...STUDIO.ink,
    spare: "#a66dff",
    text: "#f2f2f2",
    muted: "#a3a3a3",
    faint: "#6b6b6b",
    hairline: "#3a3a3a",
    gridline: "#2a2a2a",
    cross: "#4a4a4a",
    surface: "#232323",
  },
  load: () => import("./studio"),
};

export const THEMES: Theme[] = [STANDARD, STUDIO, STUDIO_DARK, COMMAND, BUREAU, BRIDGE, PHOSPHOR, TERMINAL, DAYLIGHT, SPECTRUM, SOFT];

const STORAGE_KEY = "solax.theme";

/** Studio is the design; the other themes stay in the code for later work
 * and open only from the address, as ?theme=bureau. */
const CHOSEN_BY_SWITCH = [STUDIO, STUDIO_DARK];

/** Light or dark as the system asks for it. */
function systemTheme(): Theme {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? STUDIO_DARK : STUDIO;
}

/** The mode chosen with the switch, if one was. */
function savedTheme(): Theme | null {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    const saved = CHOSEN_BY_SWITCH.find((theme) => theme.id === id) ?? null;
    // A theme left from the old picker is forgotten, so the page follows
    // the system.
    if (id !== null && !saved) localStorage.removeItem(STORAGE_KEY);
    return saved;
  } catch {
    return null;
  }
}

function chosenTheme(): Theme {
  // Outside a browser, as in the tests, the plain theme.
  if (typeof window === "undefined") return STANDARD;
  const asked = new URLSearchParams(location.search).get("theme");
  return THEMES.find((theme) => theme.id === asked) ?? savedTheme() ?? systemTheme();
}

/** The theme for this visit: Studio, light or dark as the system is, until
 * the switch picks one. Changing it loads the page again, so everything
 * drawn on a canvas starts out in the new one. */
export const theme = chosenTheme();

/** Until the switch picks a mode, the page follows the system as it changes,
 * for example at sunset. */
if (typeof window !== "undefined" && !new URLSearchParams(location.search).has("theme") && !savedTheme()) {
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (!savedTheme() && systemTheme() !== theme) location.reload();
  });
}

/** Remembers a theme and loads the page again in it. False when storage is
 * blocked, since a theme cannot outlive the reload it needs without it. */
export function switchTheme(id: string): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, id);
    const address = new URL(location.href);
    address.searchParams.delete("theme");
    history.replaceState(null, "", address);
    location.reload();
    return true;
  } catch {
    return false;
  }
}
