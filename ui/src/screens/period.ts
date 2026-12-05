import { barsHeight } from "../charts/sizing";
import { formatNumber, LOCALE } from "../format";

const MARKUP = `
  <section class="card hero summary-card loading">
    <div class="period-head">
      <div class="day-nav">
        <button type="button" class="period-prev" title="Earlier">&lsaquo;</button>
        <h2 class="period-title"></h2>
        <button type="button" class="period-next" title="Later">&rsaquo;</button>
      </div>
    </div>
    <div class="period-body">
      <p class="period-caption">Generated</p>
      <div class="hero-number"><span class="period-sum">–</span><span class="hero-unit period-unit"></span></div>
      <p class="period-average"></p>
      <p class="hero-line period-comparison" hidden></p>
    </div>
    <div class="period-empty" hidden>
      <p class="period-sentence"></p>
      <div class="day-nav"><button type="button" class="period-nearest text"></button></div>
    </div>
  </section>
  <section class="card bars-card">
    <div class="bars"></div>
  </section>
  <section class="tiles"></section>
`;

/** One figure as a card of its own: its value in large type, what it is
 * above, and a detail such as the day it happened on below. */
export interface Tile {
  label: string;
  /** The word or words of the label a theme may set in bold. */
  strong?: string;
  value: string;
  detail: string | null;
  /** A reference figure rather than part of the period's story, which a
   * theme may set quieter. */
  quiet?: boolean;
  /** The exact figure when the value is rounded, shown on hover. */
  exact?: string;
  /** A second part of the detail, such as the time of a peak, which a theme
   * may set on a line of its own at the right. */
  aside?: string;
  /** The aside sits on the detail's own line, at the right, as a time does
   * beside its day. */
  besideDetail?: boolean;
}

/** A number with its grouping and decimal marks, as the locale writes it. */
const NUMBER = /(\d(?:[\d,.\u00a0\u202f]*\d)?)/;

/** A value cut into its numbers and the words between them, so the words
 * can be set small beside the numbers. */
export function valueParts(value: string): Array<{ text: string; unit: boolean }> {
  return value
    .split(NUMBER)
    .filter((text) => text !== "")
    .map((text) => ({ text, unit: !NUMBER.test(text) }));
}

/** A label with its strong words, the first word when none are named, in
 * <strong>. */
function labelParts(label: string, strong?: string): Array<string | HTMLElement> {
  const words = strong ?? label.split(" ")[0];
  const at = label.toLowerCase().indexOf(words.toLowerCase());
  if (at < 0) return [label];
  const bold = document.createElement("strong");
  bold.textContent = label.slice(at, at + words.length);
  return [label.slice(0, at), bold, label.slice(at + words.length)].filter((part) => part !== "");
}

/** A tile's value: its numbers as text, each unit in a span of its own. */
function paintValue(element: HTMLElement, value: string): void {
  element.replaceChildren(
    ...valueParts(value).map((part) => {
      if (!part.unit) return part.text;
      const unit = document.createElement("span");
      unit.className = "unit";
      // The spaces around a unit become its margins, so a theme that sets it
      // in a pill gets no blank inside the pill.
      unit.textContent = part.text.trim();
      return unit;
    }),
  );
}

/** The exact figure, for a value shown rounded or shortened, in a bubble on
 * hover or focus. A screen reader hears both, as "6 h, exactly 5 h 30 min":
 * the element reads as one figure with its label. */
function showExact(element: HTMLElement, shown: string, exact: string): void {
  element.dataset.exact = exact;
  element.tabIndex = 0;
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", `${shown.replaceAll("\u00a0", " ")}, exactly ${exact.replaceAll("\u00a0", " ")}`);
}

function forgetExact(element: HTMLElement): void {
  delete element.dataset.exact;
  for (const name of ["tabindex", "role", "aria-label"]) element.removeAttribute(name);
}

/** A number as the locale writes it, read back. */
function readNumber(number: string, locale: string): number {
  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((part) => part.type === "group")?.value ?? ",";
  const decimal = parts.find((part) => part.type === "decimal")?.value ?? ".";
  return Number(number.replaceAll(group, "").replace(/[\u00a0\u202f]/g, "").replace(decimal, "."));
}

/** A number of a thousand or more in thousands, to a tenth: "2,511" reads
 * "2.5k". Null for a smaller one, which needs no shortening. */
export function thousands(number: string, locale = LOCALE): string | null {
  const value = readNumber(number, locale);
  if (!Number.isFinite(value) || Math.abs(value) < 1000) return null;
  return formatNumber(value / 1000, 1, locale) + "k";
}

/** A value too wide for its card beside its unit is shortened to thousands,
 * with the exact figure on hover; one still too wide is set smaller. It
 * measures, so the tiles must be on screen: a screen paints only once shown. */
function fitValues(tiles: HTMLElement): void {
  for (const value of tiles.querySelectorAll<HTMLElement>(".tile-value")) {
    if (value.scrollWidth <= value.clientWidth + 1) continue;
    const full = value.dataset.full ?? "";
    const parts = valueParts(full);
    const short = parts.length && !parts[0].unit ? thousands(parts[0].text) : null;
    if (short) {
      value.dataset.shortened = short + full.slice(parts[0].text.length);
      paintValue(value, value.dataset.shortened);
      if (!value.dataset.exact) showExact(value, value.dataset.shortened, full);
    }
  }
  // A figure still too wide sets every figure smaller, so the cards keep
  // one size between them.
  const values = [...tiles.querySelectorAll<HTMLElement>(".tile-value")];
  if (!values.some((value) => value.scrollWidth > value.clientWidth + 1)) return;
  for (const value of values) value.classList.add("tight");
  // Smaller, a shortened figure may fit whole again.
  for (const value of values) {
    if (!value.dataset.shortened) continue;
    paintValue(value, value.dataset.full ?? "");
    if (value.scrollWidth > value.clientWidth + 1) paintValue(value, value.dataset.shortened);
    else {
      delete value.dataset.shortened;
      if (value.dataset.exact === value.dataset.full) forgetExact(value);
    }
  }
}

export interface PeriodFrame {
  readonly title: HTMLElement;
  readonly previous: HTMLButtonElement;
  readonly next: HTMLButtonElement;
  /** The average under the total, and words after it that a theme may set
   * apart, as in "303 days recorded". */
  setAverage(figure: string, words?: string): void;
  readonly barsElement: HTMLElement;
  /** The period's figures, one tile each. */
  setTiles(tiles: Tile[]): void;
  /** The total, set in the hero card's large type with its unit beside it. */
  setTotal(text: string): void;
  setComparison(text: string | null): void;
  /** The period's figures and bars. */
  showContent(): void;
  /** Instead of the period, a sentence and maybe a button to another one;
   * the summary then takes the whole screen. */
  showMessage(sentence: string, nearest: { target: string; label: string } | null): void;
  /** How tall the bars are, measured from where they sit: on a computer
   * they reach down to the footer. */
  barsHeight(): number;
}

/**
 * A Month or Year screen: a summary hero card with the period between its
 * arrows, the total in large type, its average and a plain comparison; the
 * bars in a card of their own; and the figures as tiles. On a computer the
 * tiles sit under the summary with the bars beside both, as Home's cards
 * sit under its hero; on a phone the summary, the bars and the tiles stack.
 */
export function createPeriodFrame(screen: HTMLElement, goTo: (target: string) => void): PeriodFrame {
  screen.innerHTML = MARKUP;
  const find = <Found extends HTMLElement>(selector: string) => screen.querySelector(selector) as Found;
  const summaryCard = find(".summary-card");
  const barsCard = find(".bars-card");
  const body = find(".period-body");
  const sum = find(".period-sum");
  const unit = find(".period-unit");
  const comparison = find(".period-comparison");
  const tiles = find(".tiles");
  const empty = find(".period-empty");
  const sentence = find(".period-sentence");
  const nearest = find<HTMLButtonElement>(".period-nearest");
  const average = find(".period-average");
  const barsElement = find(".bars");
  // The cards arrive one after another when the period changes, not when a
  // reading or a resize paints the same period again.
  let shownPeriod = "";
  let arrival: ReturnType<typeof setTimeout> | null = null;
  nearest.addEventListener("click", () => {
    if (nearest.dataset.target) goTo(nearest.dataset.target);
  });

  return {
    title: find(".period-title"),
    previous: find<HTMLButtonElement>(".period-prev"),
    next: find<HTMLButtonElement>(".period-next"),
    setAverage(figure, words) {
      const bold = document.createElement("b");
      bold.textContent = figure;
      average.replaceChildren(bold);
      if (words) {
        const rest = document.createElement("span");
        rest.textContent = words;
        average.append(" ", rest);
      }
    },
    barsElement,
    setTiles(list) {
      tiles.replaceChildren(
        ...list.map((tile) => {
          const card = document.createElement("section");
          card.className = tile.quiet ? "card tile quiet" : "card tile";
          card.innerHTML = '<p class="tile-label"></p><p class="tile-value"></p><p class="tile-detail"></p>';
          card.querySelector(".tile-label")!.append(...labelParts(tile.label, tile.strong));
          const value = card.querySelector(".tile-value") as HTMLElement;
          paintValue(value, tile.value);
          value.dataset.full = tile.value;
          if (tile.exact) showExact(value, tile.value, tile.exact);
          const detail = card.querySelector(".tile-detail") as HTMLElement;
          detail.replaceChildren(
            ...[tile.detail, tile.aside].filter((part) => part !== null && part !== undefined).map((part, index) => {
              const span = document.createElement("span");
              span.className = index ? "tile-aside" : "tile-main";
              span.textContent = part;
              return span;
            }),
          );
          detail.hidden = tile.detail === null;
          detail.classList.toggle("side-by-side", tile.besideDetail === true);
          return card;
        }),
      );
      list.forEach((_, index) => (tiles.children[index] as HTMLElement).style.setProperty("--i", String(index)));
      const period = screen.querySelector(".period-title")?.textContent ?? "";
      if (period !== shownPeriod) {
        shownPeriod = period;
        tiles.classList.remove("arrive");
        void tiles.offsetWidth;
        tiles.classList.add("arrive");
        // Once they have arrived the class goes, or the cards a reading
        // draws again would arrive again too.
        if (arrival !== null) clearTimeout(arrival);
        arrival = setTimeout(() => {
          tiles.classList.remove("arrive");
          arrival = null;
        }, 80 + list.length * 30 + 420 + 50);
      }
      fitValues(tiles);
      // Measured against the fallback lettering, the figures are measured
      // again once the theme's own has loaded.
      if (document.fonts && document.fonts.status !== "loaded") {
        void document.fonts.ready.then(() => {
          if (tiles.isConnected) this.setTiles(list);
        });
      }
    },
    setTotal(text) {
      const split = text.lastIndexOf(" ");
      sum.textContent = split > 0 ? text.slice(0, split) : text;
      unit.textContent = split > 0 ? text.slice(split + 1) : "";
    },
    setComparison(text) {
      comparison.textContent = text ?? "";
      comparison.hidden = text === null;
    },
    showContent() {
      summaryCard.classList.remove("loading");
      screen.classList.remove("empty");
      body.hidden = false;
      empty.hidden = true;
      barsCard.hidden = false;
      tiles.hidden = false;
    },
    showMessage(text, target) {
      summaryCard.classList.remove("loading");
      screen.classList.add("empty");
      body.hidden = true;
      empty.hidden = false;
      barsCard.hidden = true;
      tiles.hidden = true;
      sentence.textContent = text;
      nearest.hidden = target === null;
      nearest.dataset.target = target?.target ?? "";
      nearest.textContent = target?.label ?? "";
    },
    barsHeight() {
      const page = document.querySelector(".page");
      const pageStyle = page ? getComputedStyle(page) : null;
      const footer = document.querySelector(".footer");
      const legend = barsElement.querySelector(".u-legend");
      const cardStyle = getComputedStyle(barsCard);
      const inCard =
        (legend instanceof HTMLElement ? legend.offsetHeight : 32) +
        (parseFloat(cardStyle.paddingBottom) || 0) +
        (parseFloat(cardStyle.borderBottomWidth) || 0);
      const below =
        inCard +
        (parseFloat(pageStyle?.rowGap ?? "") || 16) +
        (footer instanceof HTMLElement ? footer.offsetHeight : 0) +
        (parseFloat(pageStyle?.paddingBottom ?? "") || 0) +
        1;
      // The tiles end the column beside the bars on a computer; the
      // summary does when there are none.
      const column = tiles.childElementCount ? tiles : summaryCard;
      return barsHeight({
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        barsTop: barsElement.getBoundingClientRect().top + window.scrollY,
        below,
        inCard,
        columnBottom: column.getBoundingClientRect().bottom + window.scrollY,
      });
    },
  };
}

/** The sentence shown when the day rows behind a period could not be loaded. */
export function historyErrorSentence(error: string): string {
  return "The day history could not be loaded (" + error + "). It is tried again when the page reconnects.";
}
