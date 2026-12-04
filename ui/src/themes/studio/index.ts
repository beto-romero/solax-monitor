import "../shared.css";
import "./theme.css";
import { switchTheme, theme } from "..";

/**
 * Studio: Beto's light design for Home. Labels read in capitals with their
 * first word in bold ("PRODUCING now"), units sit in black pills, and the
 * charts keep Bureau's crosses on a pale card.
 */
export function mount(home: HTMLElement): void {
  // The first word in bold, the rest regular. A title the page rewrites,
  // such as "Power today", is set again each time it changes.
  const boldFirst = (element: Element | null) => {
    if (!element || element.querySelector("strong")) return;
    const text = element.textContent ?? "";
    const space = text.indexOf(" ");
    const strong = document.createElement("strong");
    strong.textContent = space < 0 ? text : text.slice(0, space);
    element.replaceChildren(strong, space < 0 ? "" : text.slice(space));
  };
  for (const label of home.querySelectorAll(".gauge-label, .hero-extra .label, .section-title")) boldFirst(label);
  boldFirst(document.getElementById("system-title"));
  topbarControls();
  const title = home.querySelector(".chart-title");
  boldFirst(title);
  if (title) new MutationObserver(() => boldFirst(title)).observe(title, { childList: true });

  // Each legend entry is outlined in its line's colour. Legends are rebuilt
  // when the chart changes, so the outline follows them.
  const outline = () => {
    for (const key of home.querySelectorAll<HTMLElement>(".legend .key")) {
      (key.parentElement as HTMLElement).style.borderColor = key.style.background;
    }
  };
  outline();
  for (const legend of home.querySelectorAll(".legend")) new MutationObserver(outline).observe(legend, { childList: true });
}

const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 4h.01M20 12h.01M12 20h.01M4 12h.01m13.647-5.657h.01m-.01 11.314h.01m-11.324 0h.01m-.01-11.314h.01"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>';
const INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/></svg>';

/**
 * The top bar as Beto drew it: a light and dark switch and a button for the
 * system details, at the right.
 */
function topbarControls(): void {
  const status = document.querySelector(".topbar-status");
  if (!status) return;
  const dark = theme.id === "studio-dark";

  const mode = document.createElement("button");
  mode.type = "button";
  mode.className = "mode-switch";
  mode.setAttribute("role", "switch");
  mode.setAttribute("aria-checked", String(dark));
  mode.setAttribute("aria-label", "Dark mode");
  mode.title = dark ? "Switch to light mode" : "Switch to dark mode";
  mode.innerHTML = '<span class="mode-knob">' + (dark ? MOON : SUN) + "</span>";
  mode.addEventListener("click", () => {
    const next = dark ? "studio" : "studio-dark";
    // The knob slides across before the page changes mode, unless the
    // system asks for less motion.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    mode.classList.add("flipping");
    mode.setAttribute("aria-checked", String(!dark));
    setTimeout(() => flip(next), still ? 0 : 200);
  });
  const flip = (next: string) => {
    // Where the browser keeps nothing, as in a private window, the mode
    // still changes, through the address, for this visit.
    if (!switchTheme(next)) {
      const address = new URL(location.href);
      address.searchParams.set("theme", next);
      location.href = address.href;
    }
  };

  const info = document.createElement("button");
  info.type = "button";
  info.className = "system-info";
  info.setAttribute("aria-label", "System details");
  info.title = "System details";
  info.innerHTML = INFO;
  info.addEventListener("click", () => (document.getElementById("system-card") as HTMLDialogElement | null)?.showModal());

  status.append(mode, info);
}
