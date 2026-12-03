import "../shared.css";
import "./theme.css";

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
