import type { DayRecords } from "../figures";
import { formatDuration, formatNumber, LOCALE, timeOfDay } from "../format";
import type { Tile } from "./period";

export interface RecordOptions { decimals: number; unit: string; heroUnit: string; timezone: string; locale?: string }

/** A day such as "14 Sept", held on one line like any other figure. */
export function dayLabel(date: string, locale = LOCALE): string {
  return new Date(date + "T00:00:00Z").toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" }).replaceAll(" ", "\u00a0");
}

/** A total time as one figure with one unit: minutes under an hour, whole
 * hours past that. Exact, with its minutes, when that is not. */
export function hoursFigure(seconds: number, locale?: string): { value: string; exact?: string } {
  if (seconds < 3600) return { value: formatDuration(seconds) };
  const value = `${formatNumber(Math.round(seconds / 3600), 0, locale)}\u00a0h`;
  const exact = formatDuration(seconds);
  return exact === value ? { value } : { value, exact };
}

/** Specific yield in kWh per kWp of panels, or per kW of the inverter's
 * rating when the panels' capacity is not configured. The figure carries
 * the energy unit alone; what it is per is said under it. */
function specificYieldTile(specificYield: NonNullable<DayRecords["specificYield"]>, options: RecordOptions): Tile {
  const value = `${formatNumber(specificYield.kwhPerKw, 0, options.locale)} ${options.unit}`;
  return specificYield.per === "panels"
    ? { label: "Specific yield", strong: "yield", value, detail: "Per kWp of panels", quiet: true }
    : { label: "Specific yield", strong: "yield", value, detail: "Per kW of inverter rating", quiet: true };
}

/** The tiles a month and a year share, by name, for each to set in its own
 * order. A record with nothing to show is null. */
export interface RecordTiles {
  best: Tile | null;
  lowest: Tile | null;
  peak: Tile | null;
  limit: Tile | null;
  heat: Tile | null;
  specific: Tile | null;
}

export function recordTiles(records: DayRecords, options: RecordOptions): RecordTiles {
  const energy = (value: number) => `${formatNumber(value, options.decimals, options.locale)} ${options.unit}`;
  const day = (date: string) => dayLabel(date, options.locale);
  const { best, lowest, peak, limitSeconds, mostAtLimit, derateCount, derateSeconds, mostDerated, specificYield } = records;
  return {
    best: best && { label: "Best day", strong: "Best", value: energy(best.kwh), detail: day(best.date) },
    lowest: lowest && { label: "Lowest day", strong: "Lowest", value: energy(lowest.kwh), detail: day(lowest.date) },
    peak: peak && {
      label: "Peak power",
      strong: "Peak",
      value: `${formatNumber(peak.watts, 0, options.locale)} ${options.heroUnit}`,
      detail: day(peak.date),
      ...(peak.at === null ? {} : { aside: timeOfDay(peak.at, options.timezone, options.locale), besideDetail: true }),
    },
    limit: limitSeconds === null
      ? null
      : {
          label: "Inverter's limit",
          strong: "limit",
          ...hoursFigure(limitSeconds, options.locale),
          ...(mostAtLimit && mostAtLimit.seconds > 0
            ? { detail: `Most on ${day(mostAtLimit.date)}`, aside: formatDuration(mostAtLimit.seconds) }
            : { detail: null }),
        },
    heat: derateCount === null
      ? null
      : {
          label: "Heat derating",
          strong: "Heat",
          value: `${derateCount} ${derateCount === 1 ? "time" : "times"}`,
          ...(mostDerated
            ? { detail: `Most on ${day(mostDerated.date)}`, aside: `${formatDuration(derateSeconds ?? 0)} total` }
            : { detail: null }),
        },
    specific: specificYield === null ? null : specificYieldTile(specificYield, options),
  };
}
