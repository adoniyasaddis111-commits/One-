// My day: today's and tomorrow's events from Google Calendar as a board. Each row has its time and a status
// word (Now, Next, Clash, Today, Tomorrow, or its length), so what needs attention stands out. Rows open the event.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);

const S = system({ ground: { light: "#E7F0FF", dark: "#101F4A" }, well: { light: "#D3E3FF", dark: "#192D66" }, ink: { light: "#0B1F4B", dark: "#EDF3FF" }, gray: { light: "#0B1F4BB3", dark: "#EDF3FFB3" }, accent: { light: "#2254F0", dark: "#7FA4FF" }, muted: { light: "#0B1F4BA8", dark: "#EDF3FF8C" } });
const { ink, gray, muted, accent, t, second, hero, tile, round, root } = S;
const RED = { light: "#C2321F", dark: "#FF8A75" };
const EVERY = 30, LATE = (EVERY - 1) * 60000, TEN = 600000, HOUR = 3600000, LEFT = { maxWidth: "infinity", frameAlign: "leading" }, P = { privacy: true };
const EVENT = /^https:\/\/www\.google\.com\/calendar\/event\?/, safe = u => (typeof u === "string" && EVENT.test(u) && !/[\\\s]/.test(u) ? u : "");
const stamp = ms => { const d = new Date(ms), z = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":00:00"; };
// With no event Google leaves the list out. Another shape is a failure. Declined events, focus time and the like are left out.
const rowsOf = ({ data: d }, zone) => { if (d && d.timeZone && d.events === undefined && !d.nextPageToken) return [];
  if (!d || !Array.isArray(d.events)) throw new Error("list_events gave another shape");
  const key = e => (e.all ? e.d : dayOf(e.a, zone));
  return d.events.filter(e => e && e.status !== "cancelled" && /^default$/i.test(e.eventType || "default") && !e.attendees?.some?.(p => p?.self && p.responseStatus === "declined"))
    .map(e => { const all = !e.start?.dateTime && typeof e.start?.date === "string";
      return { title: String(e.summary || "Busy"), all, d: all ? dayOf(e.start.date) : 0, d2: all ? dayOf(e.end?.date || e.start.date) : 0, a: all ? 0 : Date.parse(e.start?.dateTime), b: all ? 0 : Date.parse(e.end?.dateTime), busy: e.transparency !== "transparent", open: safe(e.htmlLink) }; })
    .filter(e => (e.all ? e.d2 > e.d : e.b > e.a)).sort((x, y) => key(x) - key(y) || (y.all - x.all) || x.a - y.a); };
// The one under way stays. The next takes its place 10 min before it begins, but not in the first 10 min of the one under way.
const pick = (list, now) => { const on = list.findLast(e => e.a <= now && e.b > now), next = list.find(e => e.a > now); return on && !(next && next.a - now <= TEN && now - on.a >= TEN) ? on : next; };

// What every family and the Lock Screen share: the rows ahead (today and tomorrow), the lead event, clashes and words for each.
const view = ctx => {
  const s = ctx.state, now = ctx.now, zone = ctx.timeZone, day = x => dayOf(x, zone), today = day(now);
  const clock = formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: zone }), hm = x => clock.format(new Date(x));
  const kd = e => (e.all ? Math.max(e.d, today) : day(e.a));
  const list = (s.events || []).filter(e => (e.all ? e.d <= today + 1 && e.d2 > today : e.b > now && day(e.a) <= today + 1));
  const timed = list.filter(e => !e.all), it = pick(timed, now) ?? list[0], rows = it ? [it, ...list.filter(e => e !== it)] : [];
  const clash = e => !e.all && e.busy && timed.some(o => o !== e && o.busy && o.a < e.b && e.a < o.b);
  const span = e => (e.all ? "All day" : day(e.a) === day(e.b) ? clock.formatRange(new Date(e.a), new Date(e.b)) : hm(e.a));
  const mins = e => { const m = Math.round((e.b - e.a) / 60000); return m < 60 ? m + " min" : (m % 60 ? (m / 60).toFixed(1) : m / 60) + " h"; };
  const status = e => (e === it && !e.all && e.a <= now ? ["Now", accent] : clash(e) ? ["Clash", RED] : e.all ? [kd(e) === today ? "Today" : "Tomorrow", gray] : e === it ? ["Next", ink] : kd(e) > today ? ["Tomorrow", gray] : [mins(e), muted]);
  const nClash = timed.filter(clash).length, nAll = list.filter(e => e.all && kd(e) === today).length;
  const head = nClash ? nClash + " clashing" + (nAll ? ", " + nAll + " all-day" : "") : nAll ? count(nAll, "all-day item") + " · " + rows.length + " ahead" : count(rows.length, "event") + (s.more ? "+" : "") + " ahead";
  const lead = !it ? "" : it.all ? "All day today" : it.a <= now ? "Now · until " + hm(it.b) : "Next · " + (kd(it) > today ? "tomorrow " : "") + hm(it.a);
  return { s, now, today, hm, kd, list, timed, it, rows, clash, span, status, head, lead };
};

widget = {
  layout: 2,
  initialState: { events: [], more: false, at: 0 },
  refreshMinutes: EVERY,
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    const from = new Date(ctx.now).setHours(0, 0, 0, 0), d = new Date(from), to = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7).getTime();
    const r = await connector.call("list_events", { startTime: stamp(from), endTime: stamp(to), timeZone: ctx.timeZone, orderBy: "startTime", pageSize: 40 });
    const today = dayOf(ctx.now, ctx.timeZone), ahead = rowsOf(r, ctx.timeZone).filter(e => (e.all ? e.d2 > today : e.b > ctx.now));
    ctx.state.events = ahead.slice(0, 30); ctx.state.more = ahead.length > 30 || !!r.data?.nextPageToken; ctx.state.at = ctx.now;
  },
  timeline(ctx) { const at = ctx.state.events.filter(e => !e.all && e.b > ctx.now).slice(0, 6).flatMap(e => [e.a - HOUR, e.a - TEN, e.a, e.a + TEN, e.b]);
    return [...new Set([...at, new Date(ctx.now).setHours(24, 0, 1), ctx.loadError ? ctx.state.at + LATE + 1000 : 0])]
      .filter(x => x > ctx.now).sort((x, y) => x - y).slice(0, 40).map(at => ({ at, state: {} })); },
  relevantNow(ctx) { return ctx.state.events.some(e => !e.all && ctx.now >= e.a - TEN && ctx.now < e.a + TEN); },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const f = ctx.family, v = view(ctx), { s, now, today, hm, kd, it, rows, clash, span, status } = v, small = f === "small";
    const again = side => round("arrow-clockwise", "Refresh", "refresh", {}, { frameAlign: side });
    if (!it) { const [big, note, icon] = s.more || (ctx.loadError && now - s.at > LATE) ? ["No events now", "Not loaded", "cloud-slash"] : !s.at ? ["Opening", "One moment", "calendar"] : ["All clear", "Nothing ahead", "check-circle"];
      return VStack({ ...root, align: "leading", spacing: 2 }, HStack({ align: "top", maxWidth: "infinity" }, tile(icon), Spacer(), again("topTrailing")), Spacer(), hero(note, big, small ? 17 : 28, { weight: "semibold", minScale: 0.8 })); }
    const header = (text, size = 15) => Header({ height: 32, padding: { trailing: small ? 0 : 32 } }, t(text, size, "semibold", { ...LEFT, minScale: 0.8 }));
    const when = e => (e.all ? "All day" : e === it && e.a <= now ? "Until " + hm(e.b) : (kd(e) > today ? sayDay(kd(e), ctx.locale, { weekday: "short" }) + " " : "") + hm(e.a));
    // A board row: the time over its status word in a fixed column, then the title in 2 lines.
    const row = (e, h) => { const [word, color] = status(e), strong = ["Now", "Next", "Clash"].includes(word);
      const body = HStack({ spacing: 8, height: h, ...LEFT }, VStack({ align: "leading", spacing: 4, width: 76, frameAlign: "leading" },
        t(e.all ? "All day" : hm(e.a), 13, "semibold", { monospacedDigit: true, ...P }), t(word, 13, strong ? "semibold" : "regular", { color, ...P })),
        t(e.title, 13, "semibold", { lineLimit: 2, ...LEFT, ...P }));
      return e.open ? Link(e.open, body) : body; };
    if (small) return List({ ...root, id: "events", spacing: 0, padding: { top: 0, horizontal: 4, bottom: 4 } }, header(rows.length + (s.more ? "+" : "") + " ahead"),
      rows.map(e => { const [word, color] = status(e); return VStack({ align: "leading", spacing: 4, height: ctx.height - 68, ...LEFT },
        t(word, 13, "semibold", { color, ...P }), t(e.title, 15, "semibold", { lineLimit: 2, ...LEFT, ...P }), Spacer({ minLength: 0 }), second(when(e), 15, P)); }));
    if (f === "medium") return ZStack({ ...root, align: "topTrailing", padding: { top: 0, horizontal: 4, bottom: 4 } },
      List({ id: "events", spacing: 0 }, header(v.head), rows.map(e => row(e, Math.floor((ctx.height - 68) / 2)))), again("trailing"));
    // Large and extra large: the lead event on top, with a live countdown in its last hour, then the board.
    const xl = f === "extraLarge", rest = rows.filter(e => e !== it), soon = !it.all && it.a > now && it.a - now <= HOUR;
    const top = VStack({ align: "leading", spacing: 2, ...LEFT },
      soon ? HStack({ spacing: 4, ...LEFT }, second("Next · in", 15, { fixedSize: true }), Text({ date: it.a, style: "timer" }, { font: 15, color: gray, lineLimit: 1, monospacedDigit: true, ...P })) : second(v.lead, 15, P),
      t(it.title, it.title.length * 16.8 <= 296 ? 28 : 20, "bold", { ...LEFT, ...P, accentable: true }),
      t(clash(it) ? "Clash · " + span(it) : span(it), 15, "regular", { color: clash(it) ? RED : gray, ...P }));
    // Extra large adds today's hours as a ruler: each event a bar, clashes in red, a needle at now.
    // The ruler is for the lead event's day: today, or tomorrow late in the evening. The needle shows only on today.
    const ruler = () => { const dd = it.all ? today : kd(it), w = ctx.width - 40, d0 = new Date(now), start = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + (dd - today)).getTime(), mine = v.timed.filter(e => kd(e) === dd);
      const h0 = Math.min(8, ...mine.map(e => new Date(Math.max(e.a, start)).getHours())), h1 = Math.max(20, ...mine.map(e => Math.min(24, Math.ceil((e.b - start) / HOUR))));
      const x = ms => Math.max(0, Math.min(w, ((ms - start) / HOUR - h0) / (h1 - h0) * w)), hour = formatOf(ctx.locale, { hour: "numeric", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone });
      return VStack({ align: "leading", spacing: 4, padding: { top: 16 }, ...LEFT },
        ZStack({ align: "topLeading", width: w, height: 20 }, Capsule({ fill: { color: ink, opacity: 0.15 }, width: w, height: 10, offset: { x: 0, y: 5 } }),
          mine.map(e => Capsule({ fill: clash(e) ? RED : accent, width: Math.max(10, x(e.b) - x(e.a)), height: 10, offset: { x: Math.min(x(e.a), w - 10), y: 5 }, privacy: true })),
          dd === today ? RoundedRectangle({ radius: 1.5, fill: ink, width: 3, height: 20, offset: { x: Math.min(x(now), w - 3), y: 0 } }) : null),
        HStack({ ...LEFT }, second((dd === today ? "Today" : sayDay(dd, ctx.locale, { weekday: "long" })) + " · " + hour.format(new Date(start + h0 * HOUR)), 13, { color: muted }), Spacer(), second(hour.format(new Date(start + Math.min(h1, 23.99) * HOUR)), 13, { color: muted }))); };
    // Extra large also shows the next 7 days, as a bar for the count of events on each day.
    const week = () => { const days = Array.from({ length: 7 }, (_, i) => today + i), n = days.map(dd => (s.events || []).filter(e => (e.all ? e.d <= dd && e.d2 > dd : kd(e) === dd)).length), top5 = Math.max(4, ...n), cw = Math.floor((ctx.width - 40 - 6 * 12) / 7);
      return VStack({ align: "leading", spacing: 6, padding: { top: 16 }, ...LEFT }, second("Next 7 days", 13),
        HStack({ spacing: 12, align: "bottom", ...LEFT }, days.map((dd, i) => VStack({ spacing: 4, width: cw },
          t(n[i], 13, "semibold", { color: i ? ink : accent, ...P }),
          ZStack({ align: "bottom", width: cw, height: 28 }, Capsule({ fill: n[i] ? (i ? ink : accent) : { color: ink, opacity: 0.2 }, width: 12, height: Math.max(12, n[i] / top5 * 28), privacy: true })),
          t(sayDay(dd, ctx.locale, { weekday: "narrow" }), 13, i ? "regular" : "semibold", { color: i ? gray : accent }))))); };
    const area = ctx.height - 40 - 74 - 8 - (xl ? 56 + 105 : 0), n = Math.max(1, Math.floor((area - 40) / 48)), h = Math.floor((area - 40) / n);
    return VStack({ ...root, align: "leading", spacing: 0 }, top, xl ? ruler() : null, xl ? week() : null, Spacer({ minLength: 8, maxHeight: 8 }),
      ZStack({ align: "topTrailing", ...FULL },
        rest.length ? List({ id: "events", spacing: 0 }, header(v.head), rest.map(e => row(e, h)))
          : VStack({ align: "leading", spacing: 4, ...FULL, frameAlign: "topLeading" }, t(v.head, 15, "semibold", { height: 32 }), second("Nothing else today or tomorrow", 15)),
        again("trailing")));
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("calendar", { font: 17, label: "Events ahead" }), Text(String(view(ctx).rows.length), { font: 20, weight: "semibold", lineLimit: 1, minScale: 0.6, ...P })),
    rectangular: ctx => { const v = view(ctx), it = v.it;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(it ? v.lead : "Calendar", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6, ...P }),
        Text(it ? it.title : "No events ahead", { font: 15, lineLimit: 1, ...P }),
        Text(it ? v.head : "Today and tomorrow", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6, ...P })); },
    inline: ctx => { const v = view(ctx), it = v.it; return Text(!it ? "No events ahead" : (it.all ? "" : it.a <= v.now ? "Now " : v.hm(it.a) + " ") + it.title, { lineLimit: 1, ...P }); },
  },
};
