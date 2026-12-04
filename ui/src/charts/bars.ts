import uPlot from "uplot";
import { formatNumber } from "../format";
import { axisSize } from "./day-chart";
import { axisFont, axisTextSize, colour, COLUMNS, FAINT, HAIRLINE, pixelRatio, SUN } from "./theme";

const ALERT = "#ff5f7e";

/** Bar widths: 70% of each slot, never wider than 40 CSS pixels. */
const BAR_SHARE = 0.7;
const WIDEST_BAR = 40;

export interface BarOptions {
  /** The readout's name for a slot, such as "Day". */
  slotName: string;
  /** How a slot's label reads on the axis and in the readout. */
  labelOf(label: number): string;
  unit: string;
  decimals: number;
  onPick(index: number): void;
}

export interface Outline {
  index: number;
  low: number;
  high: number;
}

/** One bar per day or month in solar yellow. A slot's projected range can
 * show as an outline above its bar, and faint dots under bars mark slots
 * with a fault. */
export class BarChart {
  private plot: uPlot | null = null;
  private outline: Outline | null = null;
  private markers: number[] = [];
  private drawnKey = "";
  private width = 0;
  private height = 0;
  private growing = 0;
  /** While the bars grow, the top of the scale their full heights set. */
  private heldTop: number | null = null;

  constructor(private readonly element: HTMLElement, private readonly options: BarOptions) {
  }

  /** Draws the bars, unless they are exactly what is already drawn: a
   * screen repaints on every reading, while a bar moves far less often. */
  setData(labels: number[], values: Array<number | null>, outline: Outline | null, markers: number[], grow = false): void {
    const key = JSON.stringify([labels, values, outline, markers]);
    if (this.plot && key === this.drawnKey && !grow) return;
    this.drawnKey = key;
    this.outline = outline;
    this.markers = markers;
    this.stopGrowing();
    const data: uPlot.AlignedData = [labels, values];
    if (!this.plot || this.plot.data[0].length !== labels.length) this.build(data);
    else this.plot.setData(data);
    if (grow) this.grow(labels, values);
  }

  private stopGrowing(): void {
    if (this.growing && typeof cancelAnimationFrame === "function") cancelAnimationFrame(this.growing);
    this.growing = 0;
    this.heldTop = null;
  }

  /** The bars rise from the floor to their height, as a new period
   * arrives. The scale is set by the full heights first and kept, so each
   * bar grows toward where it ends. None when the system asks for less
   * motion. */
  private grow(labels: number[], values: Array<number | null>): void {
    const plot = this.plot;
    if (!plot || typeof requestAnimationFrame !== "function" || typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const duration = 600;
    const highest = Math.max(0, ...values.map((value) => value ?? 0));
    this.heldTop = Math.max(highest, this.outline?.high ?? 0, 1) * 1.08;
    // From the floor, before the full heights are ever painted.
    plot.setData([labels, values.map((value) => (value === null ? null : 0))]);
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Decelerating, as the cards do (ease-out quart).
      const share = 1 - Math.pow(1 - t, 4);
      plot.setData([labels, values.map((value) => (value === null ? null : value * share))]);
      if (t < 1) this.growing = requestAnimationFrame(frame);
      else this.heldTop = null;
    };
    this.growing = requestAnimationFrame(frame);
  }

  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.plot?.setSize({ width, height });
  }

  destroy(): void {
    this.stopGrowing();
    this.plot?.destroy();
    this.plot = null;
  }

  private build(data: uPlot.AlignedData): void {
    this.plot?.destroy();
    const { options } = this;
    const width = this.width || this.element.clientWidth || 640;
    const height = this.height || 240;
    const textSize = axisTextSize(width);
    const slotWidth = (plot: uPlot) => plot.bbox.width / Math.max(1, plot.data[0].length);
    const barWidth = (plot: uPlot) => Math.min(slotWidth(plot) * BAR_SHARE, WIDEST_BAR * pixelRatio());

    const plot = new uPlot(
      {
        width,
        height,
        legend: { live: true },
        cursor: { drag: { x: false, y: false, setScale: false }, points: { show: false }, y: false },
        scales: {
          x: { time: false, range: (_plot, min, max) => [min - 0.5, max + 0.5] },
          y: { range: (_plot, _min, max) => [0, this.heldTop ?? Math.max(max ?? 0, this.outline?.high ?? 0, 1) * 1.08] },
        },
        axes: [
          {
            stroke: FAINT,
            font: axisFont(textSize),
            grid: { show: false },
            ticks: { show: false },
            // Room under the bars for the fault dots.
            gap: 14,
            space: textSize * 2.2,
            values: (_plot, ticks) => ticks.map((tick) => (Number.isInteger(tick) ? options.labelOf(tick) : "")),
          },
          {
            stroke: FAINT,
            font: axisFont(textSize),
            grid: { stroke: HAIRLINE, width: 1, ...(COLUMNS ? { dash: [4 * pixelRatio(), 4 * pixelRatio()] } : {}) },
            ticks: { stroke: HAIRLINE, ...(COLUMNS ? { show: false } : {}) },
            values: (_plot, ticks) => ticks.map((tick) => formatNumber(tick, 0) + " " + options.unit),
            size: axisSize,
          },
        ],
        series: [
          { label: options.slotName, value: (_plot, value) => (value === null || value === undefined ? "–" : options.labelOf(value)) },
          {
            label: options.unit,
            stroke: SUN,
            // A theme's columns run from one colour at the floor to another
            // at the top of the chart, so a taller bar reaches further into
            // the second.
            fill: COLUMNS
              ? ((columns) => (chart: uPlot) => {
                  // The legend asks for its key's colour before the plot has
                  // a size; the key gets its sweep from the theme's styles.
                  if (!Number.isFinite(chart.bbox?.height)) return columns.from;
                  const gradient = chart.ctx.createLinearGradient(0, chart.bbox.top + chart.bbox.height, 0, chart.bbox.top);
                  gradient.addColorStop(0, columns.from);
                  gradient.addColorStop(1, columns.to);
                  return gradient;
                })(COLUMNS)
              : colour(SUN, 0.85),
            width: 0,
            paths: uPlot.paths.bars!({ size: [BAR_SHARE, WIDEST_BAR], ...(COLUMNS ? { radius: [0.5, 0.5] as [number, number] } : {}) }),
            points: { show: false },
            value: (_plot, value) => formatNumber(value, options.decimals),
          },
        ],
        hooks: {
          draw: [
            (chart) => {
              const context = chart.ctx;
              const ratio = pixelRatio();
              context.save();
              const outline = this.outline;
              if (outline && outline.index < chart.data[0].length) {
                const middle = chart.valToPos(chart.data[0][outline.index], "x", true);
                const half = barWidth(chart) / 2;
                const top = chart.valToPos(outline.high, "y", true);
                const bottom = chart.valToPos(outline.low, "y", true);
                context.strokeStyle = colour(SUN, 0.6);
                context.lineWidth = ratio;
                context.setLineDash([3 * ratio, 3 * ratio]);
                context.strokeRect(middle - half, top, half * 2, bottom - top);
                context.setLineDash([]);
              }
              context.fillStyle = colour(ALERT, 0.7);
              for (const index of this.markers) {
                if (index >= chart.data[0].length) continue;
                const middle = chart.valToPos(chart.data[0][index], "x", true);
                context.beginPath();
                context.arc(middle, chart.bbox.top + chart.bbox.height + 6 * ratio, 2.5 * ratio, 0, Math.PI * 2);
                context.fill();
              }
              context.restore();
            },
          ],
        },
      },
      data,
      this.element,
    );
    this.plot = plot;
    // The page check finds a bar's position through it, as for day charts.
    Object.assign(this.element, { solaxPlot: plot });
    plot.over.addEventListener("click", () => {
      const index = plot.cursor.idx;
      if (index !== null && index !== undefined) options.onPick(index);
    });
  }
}
