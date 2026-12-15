// Zo: who is in the voice channels of the Discord server, from its public server widget.
const GUILD = "659474393654624317", NAME = "Zo";
const API = "https://discord.com/api/guilds/" + GUILD + "/widget.json", OPEN = "https://discord.com/channels/" + GUILD;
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
const { gray, muted, accent, t, second, round, root } = system({ accent: { light: "#4752C4", dark: "#8C95FF" } });
const LEFT = { textAlign: "leading", maxWidth: "infinity", frameAlign: "leading" };
const people = n => n === 0 ? "Personne" : n + (n === 1 ? " personne" : " personnes");

widget = {
  layout: 2,
  initialState: { ch: [], online: 0, at: 0 },
  refreshMinutes: 15,
  async load(ctx) {
    const r = await fetch(API);
    if (!r.ok) throw new Error("HTTP " + r.status + " for server widget: " + (await r.text()).slice(0, 200));
    const d = await r.json();
    if (!d || !Array.isArray(d.channels)) throw new Error("bad shape of server widget");
    const members = (Array.isArray(d.members) ? d.members : []).filter(m => m && m.username);
    const ch = d.channels.filter(c => c && c.id).map(c => ({ id: String(c.id), name: String(c.name || "Salon"), pos: +c.position || 0,
      people: members.filter(m => String(m.channel_id) === String(c.id)).map(m => String(m.username)) }));
    ch.sort((a, b) => (b.people.length > 0) - (a.people.length > 0) || a.pos - b.pos);
    ctx.state.ch = ch.slice(0, 30);
    ctx.state.online = +d.presence_count || members.length;
    ctx.state.at = ctx.now;
  },
  leftOut: { small: ["refresh"] },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, H = ctx.height, list = ctx.state.ch || [], inVoice = list.reduce((s, c) => s + c.people.length, 0);
    const base = { ...root, spacing: 0, align: "leading" }, headed = { ...base, padding: { horizontal: 4, bottom: 4 } };
    const again = round("arrow-clockwise", "Actualiser", "refresh", {}, { frameAlign: "trailing" });
    if (!list.length) return VStack(base, Icon("headphones", { font: f === "small" ? 40 : 48, style: "duotone", color: accent, fill: { light: "#C9CDF5", dark: "#3A3F7A" }, label: "Vocal" }), Spacer(),
      t(NAME, f === "small" ? 20 : 28, "bold"), second("Salons vocaux", 15, { padding: { top: 4 } }));
    const names = c => c.people.join(", ");
    // The motif: a speaker and the count of people in the channel, in the accent when someone is there.
    const count = (c, size) => HStack({ spacing: 4, fixedSize: true }, Icon(c.people.length ? "speaker-high" : "speaker-none", { font: 17, style: c.people.length ? "fill" : undefined, color: c.people.length ? accent : muted, label: c.people.length ? "En vocal, " + c.name : "Vide, " + c.name }),
      t(String(c.people.length), size, "semibold", { color: c.people.length ? accent : muted, monospacedDigit: true }));
    const who = (c, size, lines) => t(c.people.length ? names(c) : "Personne", size, "regular", { color: c.people.length ? gray : muted, lineLimit: lines, ...LEFT, privacy: c.people.length > 0 });
    const row = (c, h, size, lines) => Link(OPEN + "/" + c.id, HStack({ spacing: 12, height: h, maxWidth: "infinity" },
      VStack({ align: "leading", spacing: size > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(c.name, size, "semibold", LEFT), who(c, size, lines)), count(c, size)));
    if (f === "small") { const h = H - 68;
      return VStack(headed, List({ id: "voice", spacing: 0 }, Header({ height: 32 }, t(NAME, 17, "semibold", LEFT)),
        list.map(c => VStack({ align: "leading", spacing: 4, height: h, maxWidth: "infinity", frameAlign: "topLeading" },
          Link(OPEN + "/" + c.id, VStack({ align: "leading", spacing: 4, maxWidth: "infinity" }, t(c.name, 15, "semibold", LEFT), HStack({ spacing: 4 }, count(c, 15), t(c.people.length ? "en vocal" : "vide", 15, "regular", { color: c.people.length ? gray : muted })))),
          Spacer({ minLength: 0 }), who(c, 13, 2))))); }
    if (f === "medium") return ZStack({ ...headed, align: "topTrailing" }, List({ id: "voice", spacing: 0 },
      Header({ height: 32, padding: { trailing: 32 } }, t(NAME + " · " + inVoice + " en vocal", 17, "semibold", { minScale: 0.8, ...LEFT })),
      list.map(c => row(c, (H - 68) / 2, 13, 1))), again);
    // large and extraLarge: the count of people in voice on top, then the channels. extraLarge adds a bar of people per channel.
    const xl = f === "extraLarge", heroH = 84, extra = xl ? 132 : 0, avail = H - 40 - heroH - 12 - extra - 32;
    const n = Math.max(1, Math.min(list.length, Math.floor(avail / 46))), rh = avail / n, size = rh >= 56 ? 15 : 13, lines = rh >= 70 ? 2 : 1;
    const hero = Link(OPEN, VStack({ align: "leading", spacing: 2, height: heroH, maxWidth: "infinity", frameAlign: "topLeading" },
      second(NAME + " · en vocal", 15), t(people(inVoice), 34, "bold", { color: inVoice ? accent : muted, contentTransition: "numericText", accentable: true }),
      second(ctx.state.online + " en ligne", 15, { contentTransition: "numericText" })));
    const top = list.slice(0, 6), most = Math.max(1, ...top.map(c => c.people.length));
    const bars = VStack({ align: "leading", spacing: 6, height: 120, maxWidth: "infinity" }, t("Par salon", 15, "semibold", LEFT),
      Chart({ type: "bar", data: top.map(c => ({ x: c.name.slice(0, 8), y: c.people.length })), color: accent, domain: [0, most], yAxis: false, barRadius: 4, maxWidth: "infinity", maxHeight: "infinity", label: "Personnes par salon" }));
    return VStack({ ...base, padding: { horizontal: 4, top: 4, bottom: 4 } }, hero, Spacer({ minLength: 12, maxHeight: 12 }),
      xl ? VStack({ spacing: 0, padding: { bottom: 12 } }, bars) : null,
      ZStack({ align: "topTrailing" }, List({ id: "voice", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, t("Salons vocaux", 17, "semibold", LEFT)),
        list.map(c => row(c, rh, size, lines))), again));
  },
};
