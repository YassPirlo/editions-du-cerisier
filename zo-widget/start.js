// ICONS. `Icon(name, {style, fill})` draws Phosphor Icons by their names ("arrow-up-right"), in a square of 1.2 x the font. No SF Symbols, no logos. The drawing is smaller than its square: font 17 beside words and in buttons, 20 in a tile. Find a name: `check.mjs --icons coffee rain`.
// STYLES. No `style`: lines, for controls and beside words; bold at weight semibold or more, also an inherited one ("bold" and "regular" force it). "fill": solid, for the on state, tiny sizes and busy ground. "duotone": thin lines over a pale shape, for things (sun, cup, pet) from font 17 on: take it where icons tell rows or cells apart, and for an empty state. The prop `fill` gives that shape a second color: the thing's own or the accent. Keep it far from the lines' color in both modes, as in `Icon("sun", {font: 28, style: "duotone", color: "#3A2A00", fill: "#FFC53D"})`; under white lines take a middle or deep tone. A tinted or clear Home Screen drops that color: never show a state by it. 1 style for the things of a widget, plus "fill" for on. plus, minus, x, check, checks and dots-three keep lines: fill and duotone put them in a box. fill does so with waves, chart-line and list-checks too, and puts snowflake on a disc.
// AN IDEA that you may use, not a rule: if the widget is about 1 thing that an icon shows well (a cat, a plant, a coffee, a race, a target), 1 duotone icon of it in 2 colors, font 40 to 56, can name the subject in the FIRST picture. Pick its place by the direction: beside the title, beside the number, in a corner, in a ring, on a badge or a stamp. Look the thing up with `--icons`. Leave it out where you draw the thing, or where the number or the manner needs the room.
// Actions: plus minus x check checks plus-circle x-circle check-circle circle play pause stop shuffle arrow-clockwise (refresh) arrow-counter-clockwise (reset) arrow-bend-up-left (undo) arrows-clockwise pencil-simple trash copy export (share) magnifying-glass gear-six dots-three
// Arrows: arrow-up arrow-down arrow-left arrow-right arrow-up-right arrow-square-out caret-up caret-down caret-left caret-right trend-up trend-down
// State: warning warning-circle info question prohibit seal-check lock lock-open eye eye-slash bell bell-slash cloud-slash (offline) star heart flag push-pin thumbs-up smiley crown target trophy lightning lightbulb fire sparkle
// Time, sky, place: clock timer alarm hourglass calendar sun sun-horizon moon moon-stars cloud cloud-sun cloud-rain cloud-snow cloud-fog cloud-lightning drop wind snowflake umbrella thermometer globe map-pin house buildings tree leaf mountains waves
// Things: envelope chat phone user users book-open note file folder list-checks gift ticket key coffee fork-knife pill barbell bed bicycle car train airplane person-simple-run paw-print plant credit-card wallet coins chart-bar chart-line gauge camera music-note headphones game-controller dice-five cake wrench broom brain
// 4 names draw another thing than in Phosphor: memory a brain, notification a bell, share an arrow out of a box, book an open book. Names in older widgets (add, starFilled) still work. Weather in 2 or 3 colors: `skyGlyph` of parts.js, not mixed with the cloud icons. If no icon shows the thing: draw it, say it in a word, or leave it out: no icon of another meaning, no emoji in its place. A thin icon over 40 pt is no hero: take duotone or fill, or draw it.

// 1. FUNCTIONS. Copy into widget.js only those that you use, as they are, with those that they call. x, y, w, h, d, r are points from the top left. A part with x and y goes into pin(...).
// PARTS. Copy the ones that you need, as they are. x, y, w, h, d are points from the top left of the widget. A part with x and y goes into pin(...).
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);   // a part with its own 0...1 room for Paths
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;                                       // the same chance at each render
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
// system(): the parts of TYPE AND GRID in 1 palette, each color a {light, dark} pair or 1 value. With no argument: the white card. root: the props of the root. t: a text in the ink, second: in gray. hero: a value under its label. pair: a title over its gray line. chip: a value on a flat sign. tile: an icon on a plate. box: a group on the well color. main and quiet take o.icon and o.font. round: a button with only an icon. Its code is in the example.
// DATES AND COUNTS. Do not work out a date, a count of days, a streak or the moon anew: copy these, as they are. The first 5 (DAY, dayAt, FORMATS and formatOf, dayOf, partsOf) go with each of the others.
// A day is a whole number here: the count of calendar days since Jan 1 1970. Days add and subtract as numbers, with no hours, no zone and no change of the clocks between them. dayAt, dayOf, nextOccurrence and nextWeekday give such a day.
// now is ctx.now and zone is ctx.timeZone, each time. when: ms, seconds (as many APIs send them), a Date, a day, or a text of an API ("2026-11-30", "2026-11-30T18:00": the day as it stands there. With "Z" or "+01:00" at its end: that moment, in the zone).
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);                                        // calendar days: 0 is today, 1 is tomorrow, below 0 is past
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);                                       // "1 day", "2 days", "0 days"
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };   // a birthday, a holiday: today counts. Feb 29 waits for a leap year. Feb 30: undefined
const nextWeekday = (weekday, now, zone) => { const today = dayOf(now, zone); return today + (weekday - partsOf(today).weekday + 7) % 7; };   // today counts
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);                                      // a forecast: daysFrom(dayOf(now, zone), 5)
// For `timeline`: 1 picture ahead at the start of each of the next n days, by the iPhone's own clock and zone. No code runs by itself at midnight. With `refreshMinutes: 720` the list is made anew long before it ends, and each entry costs memory and time, so 3 are enough: timeline(ctx) { return midnights(ctx.now); }
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);         // the 7 days of the week that holds the day. firstWeekday: 0 Sunday, 1 Monday
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };   // ISO 8601
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };   // rows of 7 cells. Leave a cell empty, or faint, when inMonth is false
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));   // the head of the grid, in the same order
// markOf(day): true (or 1, or a time) when the day is done, false when it has failed, undefined when it has no mark. Today with no mark is still open and does not end the streak. Today failed gives 0. The count stops at the first day that is not done, and after 10 years.
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));   // the % for the words, rounded. 100 only when all is done, 0 only when nothing is. The bar takes part / whole

// 2. THE EXAMPLE for your build. Take its build and its finish (type, gaps, parts, calm), not its colors. For the very same subject keep its motif too.
// EXAMPLE, level 2. Build: headlines from the net, each a link. The request: "top 5 hacker news stories with points, tap to open. make it a widget please"
// Level 2: titles are the core, so each size shows whole titles, led by their points in chips, with pages and refresh in the corner. Learn: load() and its failure, a type size that fits the longest title, Links.
// widget.json: "updates": [{"kind": "poll", "origin": "inferred", "minutes": 30}]
// look: {"idea":"What the top story is now, and how the others compare","hero":"The title of the top story, chips of points lead the rows","verdict":"none","archetype":"headline","palette":"mist, blue chips","type":"system"}
const API = "https://hacker-news.firebaseio.com/v0", TALK = "https://news.ycombinator.com/item?id=";
// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const { ground, well, ink, accent, t, second, tile, round, chip, root } = system({ ground: { light: "#E7F0FF", dark: "#101F4A" }, well: { light: "#D3E3FF", dark: "#192D66" }, ink: { light: "#0B1F4B", dark: "#EDF3FF" }, gray: { light: "#0B1F4BB3", dark: "#EDF3FFB3" }, accent: { light: "#2254F0", dark: "#7FA4FF" } });
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
// the largest of the sizes at which n characters fit in w x h pt. A semibold letter is about 0.52 of its size wide, and a broken line loses about a tenth. strict: 0 if none fits, else the smallest.
const need = (n, w, s) => Math.ceil(n * s * 0.52 / (w * 0.88)), room = (h, s) => Math.floor((h + 3) / (s * 1.2 + 3));   // a line is 1.2 x the size, and lineGap adds 3
const fit = (n, w, h, sizes, strict) => sizes.find(s => need(n, w, s) <= room(h, s)) || (strict ? 0 : sizes[sizes.length - 1]);

widget = {
  layout: 2,
  initialState: { stories: [] }, refreshMinutes: 30,
  async load(ctx) {
    const ids = await (await fetch(API + "/topstories.json")).json();
    const items = await Promise.all(ids.slice(0, 5).map(async id => (await fetch(API + "/item/" + id + ".json")).json()));
    ctx.state.stories = items.filter(s => s && s.title).map(s => ({ id: s.id, title: String(s.title), points: s.score || 0, talk: s.descendants || 0, url: /^https:\/\/[^\/?#]/.test(s.url || "") ? s.url : TALK + s.id }));
  },
  leftOut: { small: ["refresh"] },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.family, w = W - 40, list = ctx.state.stories, top = list[0], tall = f === "large" || f === "extraLarge", xl = f === "extraLarge";
    const num = v => new Intl.NumberFormat(ctx.locale).format(v);
    const base = { ...root, spacing: 0, align: "leading" }, headed = { ...base, padding: { horizontal: 4, bottom: 4 } };
    if (!top) return VStack(base, tile("newspaper", tall ? { font: 40, style: "duotone", width: 72, height: 72, cornerRadius: 16 } : {}), Spacer(), t(ctx.loadError ? "No stories now" : "Top stories", tall ? 28 : f === "small" ? 17 : 20, "semibold", { lineLimit: 2, ...LEFT }), second(ctx.loadError ? "Again soon" : "One moment", 15, { padding: { top: 4 } }));
    const title = (s, size, lines, o = {}) => t(s.title, size, "semibold", { lineLimit: lines, ...LEFT, ...o });
    // The motif: points in a chip. The top story has the solid one.
    const score = (s, o) => chip(num(s.points) + (o ? " points" : ""), 15, { color: s === top ? ground : ink, background: s === top ? accent : well, ...(o || { width: 56, padding: 0 }) });
    const again = round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: "trailing" });
    // small: 1 story a page, its points on top, its title at the bottom. medium: 2 stories a page, 1 if a title is long. Refresh keeps the corner, the page buttons stand beside it.
    if (f === "small") { const h = H - 68, size = fit(Math.max(...list.map(s => s.title.length)), w, h - 38, [15, 13]);
      return VStack(headed, List({ id: "stories", spacing: 0 }, Header({ height: 32 }, t("News", 15, "semibold", LEFT)), list.map(s => ZStack({ align: "topLeading", height: h, maxWidth: "infinity" }, title(s, size, room(h - 38, size), { height: h, frameAlign: "bottomLeading" }),
        Link(s.url, HStack({ height: 32 }, score(s, { height: 30 }))))))); }
    const per = list.some(s => need(s.title.length, w - 68, 15) > 2) ? 1 : 2;
    if (f === "medium") return ZStack({ ...headed, align: "topTrailing" }, List({ id: "stories", spacing: 0 }, Header({ spacing: 8, height: 32, padding: { trailing: 32 } }, t(list.length + " stories", 17, "semibold", { minScale: 0.8, ...LEFT })),
      list.map(s => Link(s.url, HStack({ spacing: 12, height: (H - 68) / per, maxWidth: "infinity", frameAlign: per > 1 ? "bottom" : "center" }, score(s), title(s, 15, per > 1 ? 2 : 4))))), again);
    // The tall families. Rows of 13 (extraLarge: 15 if the longest title has 2 lines). The headline gets the rest. The air of the last row is the bottom margin.
    const rest = list.slice(1), tw = w - 68, long = Math.max(0, ...rest.map(s => s.title.length)), lines = size => Math.ceil(long * size * 0.52 / (tw * 0.92)), bs = xl && lines(15) <= 2 ? 15 : 13, bl = Math.max(1, lines(bs));
    const rh = Math.max(xl ? 75 : 48, Math.ceil(bl * (bs * 1.2 + 3)) + (xl ? 29 : 6)), band = xl ? 56 : 0, free = H - (xl ? 76 : 72) - band, top2 = xl ? 62 : 38;
    const lh = free - rh * Math.min(rest.length, Math.floor((free + 3 - top2 - need(top.title.length, w, 17) * 23.4) / rh));   // a row goes to the next page before the headline is cut
    const brief = s => Link(s.url, HStack({ height: rh }, HStack({ spacing: 12 }, score(s), VStack({ align: "leading", spacing: bs > 13 ? 6 : 4, maxWidth: "infinity" }, title(s, bs, bl), xl ? second(num(s.talk) + " comments", bs) : null))));
    // The lead story: its whole title in the largest size that fits, then its points. minScale is the net under fit().
    const size = fit(top.title.length, w, lh - top2, [28, 20, 17]), most = Math.max(1, ...list.map(s => s.points));
    const lead = Link(top.url, VStack({ align: "leading", spacing: 0, width: w, height: lh }, xl ? second("Top story", 15, { padding: { bottom: 6 } }) : null, title(top, size, room(lh - top2, size), { weight: "bold", minScale: 0.8 }), Spacer({ minLength: 0 }),
      HStack({ spacing: 12 }, score(top, { height: 30 }), second(num(top.talk) + " comments", 15))));
    // The picture of the data: 1 bar for each story, as tall as its points. The lead one is solid.
    const bars = HStack({ align: "bottom", spacing: 8, height: band, frameAlign: "bottom", label: "Points of the " + list.length + " stories" }, list.map((s, i) =>
      RoundedRectangle({ radius: 6, fill: accent, opacity: i ? 0.3 : 1, width: (w - 32) / 5, height: Math.max(12, s.points / most * (band - 16)), accentable: !i })));
    return VStack({ ...base, padding: { horizontal: 4, top: 4 } }, lead, xl ? bars : null, ZStack({ align: "topTrailing", padding: { top: xl ? 8 : 4 } }, List({ id: "stories", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t("More", 17, "semibold", LEFT)), rest.map(brief)), again));
  },
};
