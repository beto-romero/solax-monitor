# solax-monitor redesign: decisions

Notes for Beto and Mohana's portfolio case study. The redesign covers the
Home, Month and Year screens, in light and dark.

Demo with synthetic data: https://solax-redesign-demo.vercel.app
(add `?scene=fault` to the address to see the fault screen).

## The problem

The app showed almost every reading, but it did not answer the question that
matters: is the installation producing what it should? Everything carried the
same weight, and the project's central finding, that heat makes the inverter
step its power down, sat in a row at the bottom of a card, a tab away from the
temperature.

## The design: Studio

Beto designed the screens in Figma and named the result "Studio": a warm grey
page, near-black ink, capital labels with one bold word ("PRODUCING now"),
units in black pills, Nunito, crossed chart grids, and rounded bars that sweep
from sun yellow to sky blue.

The personality we aimed for: calm, clear, trustworthy. A well-made domestic
instrument, read at a glance, reassuring when all is well, and one that warns
without alarming. What it should not look like: a generic corporate dashboard,
a crypto app, or a raw technical panel.

## Principles

1. Answer "is everything fine?" before showing any number.
2. Every colour means one thing: yellow solar, sky blue grid, orange heat, red
   fault, green fine. Never decorative.
3. Hierarchy through size and weight, not boxes: the figure leads; its unit and
   context stay quiet.
4. Honest data: no invented thresholds, and a rounded figure always gives its
   exact value on demand.
5. Calm by default: motion only when something changes, and none when the
   system asks for reduced motion.

## Home

| Decision | Why |
|---|---|
| A status sentence at the very top | Answers "is everything fine?" without reading numbers. It follows an order: fault, no signal, asleep, connecting, heat, limit, and only then normal. |
| Three key figures: now, today and temperature | Temperature moves up to the first level because it explains the power. |
| Temperature as the second chart by default | Power and heat are read together, in two charts on the same time axis rather than one with two scales, which would invent correlations. |
| Overheating bands on both charts | Cause and effect line up down the page. |
| One power line when the page opens | Solar and grid nearly match; two lines read as jitter. The grid line is one click away in the legend. |
| One tooltip for both charts instead of three legends | It shows time, values and state on both charts at once. |
| The chart's title is "Power" on every day | The day picker beside it says which day it is, so nothing shifts when the day changes. |
| Detail readings to one side; device data folded away | Still available without competing with what matters. |
| No 85 °C or 2.4 kW marks on the gauges | The app does not receive those values. Fixing them in would invent a figure that depends on each installation. |

### The fault screen

Before, a fault showed only the inverter's code. Now it says, in plain words,
what happened and what to do, with the code underneath for the installer:

- **Grid lost:** "Stopped: the grid is off". The inverter stops when the grid
  goes, to keep line workers safe, and restarts by itself once it is back; if
  the house has power and it lasts, check the inverter's AC breaker.
- **Grid voltage or frequency:** "Stopped: the grid is out of range", with the
  same advice.
- **Permanent fault:** it will not restart by itself; contact the installer.
- **Any other fault:** if it lasts more than an hour, contact the installer.

The power gauge reads "Stopped by a fault" instead of a percentage.

## Month and Year

| Decision | Why |
|---|---|
| A summary first: the period's total, its average and a plain comparison ("2% less per day than September") | It is the question a period view is opened for. |
| Bars sweeping from yellow at the floor to sky blue at the top, on a dashed grid | A taller bar reaches further into the blue; the grid stays out of the way. |
| Cards in the order of the period's story | Best and lowest day first, then what held it back (the inverter's limit and heat derating), then peak power. Reference figures close the list: specific yield, CO₂ avoided, days recorded, lifetime totals. |
| Reference cards set quieter | The same type, an outline without the fill or shadow, so the story reads first. |
| Cards whose detail runs two lines share a row | A one-line card is not stretched by its neighbour. |
| Every title on one line, its key word in bold | Shorter titles; the card is read by its bold word. |
| Long figures: shrink first, then shorten | Figures are made smaller together so a row keeps one size; only if that is not enough does "2,511" become "2.5k". The exact value appears on hover or keyboard focus, and a screen reader hears both. |
| The inverter's limit in whole hours | "6 h" reads at a glance; the exact "5 h 30 min" is on hover. |
| A day and its time on one line, date left, time right | As in Beto's review of the cards. |

## Phone

- The navigation is a floating bar of pills at the bottom, the same pills as
  on a computer, within the thumb's reach.
- The light/dark switch and the info button are slightly larger, for a finger.
- The time and "Updates every 5s" share one line under the status.

## Light and dark

Studio follows the system's light or dark setting until the user flips the
switch; the choice is then remembered on that browser. With nothing chosen,
the page follows the system as it changes.

## Motion

Calm by default; things move only when something changes:

- A screen fades in, part after part, when it is opened.
- A new month or year: its bars grow from the floor and its cards rise into
  place one after another. A new reading moves nothing.
- A new status: its words arrive again and its dot rings once.
- The mode switch's knob slides before the page changes mode.
- Buttons give slightly under a press.
- The power gauge settles into its new width.

None of it plays when the system asks for reduced motion.

## Themes, explored and set aside

Alongside Studio we explored eight themed modes (a tactical panel, a terminal
with the power in ASCII art, retro phosphor, and others), each its own
aesthetic taken from a genre, not copied from any work. They were set aside
for now: Studio is the design. Their code stays in the branch and opens only
with `?theme=` in the address.

## Data used

One of Mohana's real days, replayed only on Beto's computer; it is private and
not in the repository. Earlier days, Month and Year are synthetic, so the
overheating states were tested on synthetic days.

## Still to do

- Try it with Mohana's inverter and real days, overheating ones especially.
- An independent technical review before proposing the change to Mohana's
  repository, in a version with Studio only.
