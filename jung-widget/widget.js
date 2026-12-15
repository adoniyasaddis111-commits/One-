// Daily Jung: one idea from Jung's psychology a day, its meaning, a short quote and a question,
// over a cross-section of the psyche as an island in the sea. The dot marks where the idea lives.
const P = (light, dark) => ({ light, dark });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, { hidden, ...o } = {}) => Button({ action, args, hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, { hidden, ...o } = {}) => Button({ action, args, hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, { hidden, ...o } = {}) => Button({ action, args, hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// name, layer, meaning, quote (from the Collected Works; … marks words left out), volume, paragraph, question
const IDEAS = [
  ["The ego", "conscious", "The ‘I’ at the centre of what you are aware of.", "…the ego is the subject of all personal acts of consciousness.", "9ii", 1, "What did your ego insist on today?"],
  ["The persona", "conscious", "The social mask you wear to get along with others.", "The persona is … fittingly enough a kind of mask…", "7", 305, "Which mask did you wear most today?"],
  ["The shadow", "personal", "The sides of yourself you would rather not see.", "Everyone carries a shadow, and the less it is embodied … the blacker and denser it is.", "11", 131, "Who annoyed you more than they should have?"],
  ["Projection", "personal", "Seeing your own hidden traits in other people.", "Projections change the world into the replica of one’s own unknown face.", "9ii", 17, "Which harsh judgement might be about you?"],
  ["Complexes", "personal", "Charged knots of feeling that can take you over.", "In a word, complexes behave like independent beings.", "8", 253, "When did you react harder than you meant to?"],
  ["Collective unconscious", "collective", "A deep layer of mind that all people share.", "This collective unconscious … consists of pre-existent forms, the archetypes.", "9i", 90, "Which old story feels most like your life now?"],
  ["Anima and animus", "collective", "The inner figure of the other sex in each person.", "…the man is compensated by a feminine element, so woman … by a masculine one.", "9ii", 27, "What side of you do others carry for you?"],
  ["The Self", "whole", "The whole psyche, and the centre that holds it.", "The self is not only the centre, but also the whole circumference…", "12", 44, "When did you last feel whole, not split?"],
  ["Individuation", "whole", "The lifelong work of becoming your whole self.", "…individuation as ‘coming to selfhood’ or ‘self-realization.’", "7", 266, "What small step would make you more yourself?"],
  ["Extraversion", "conscious", "Energy that turns outward, to people and things.", "Extraversion is characterized by interest in the external object…", "6", 972, "What out in the world gave you energy today?"],
  ["Introversion", "conscious", "Energy that turns inward, to thoughts and images.", "Introversion … being directed not to the object but to the subject…", "6", 976, "What did you need quiet time to make sense of?"],
  ["Dreams compensate", "personal", "Dreams show what your waking view leaves out.", "Dreams, I maintain, are compensatory to the conscious situation of the moment.", "8", 487, "What does your last dream show you ignore?"],
  ["The dream as a door", "collective", "Dreams open onto parts of you thought can’t reach.", "The dream is a little hidden door in the innermost and most secret recesses of the soul.", "10", 304, "Write down one dream image. Don’t explain it."],
  ["The scarab", "whole", "A beetle appeared as a patient told a scarab dream.", "I handed the beetle to my patient with the words, ‘Here is your scarab.’", "8", 982, "Has the world ever answered an inner question?"],
  ["Synchronicity", "whole", "A meaningful coincidence of inner and outer events.", "…external events which appear as meaningful parallels…", "8", 850, "What coincidence did you notice today?"],
];
const LAYER = { conscious: "Conscious mind", personal: "Personal unconscious", collective: "Collective unconscious", whole: "The whole psyche" };
const SHORT = { conscious: "Surface", personal: "Below", collective: "Deep", whole: "Whole" };

const SKY = P("#DCE4FF", "#2A3A7E"), SEA = P("#2F52C8", "#1B3594"), LAND = P("#D9AE4C", "#A8842F"), DOT = P("#FF5A3C", "#FF6B4F"), SKYINK = P("#141A2E", "#E9ECF6"), GOLD = P("#F0C75E", "#E2B44B");
const S = system({ ground: P("#142A73", "#070F30"), well: P("#1F3FA6", "#14266B"), ink: P("#FFFFFF", "#E9ECF6"), gray: P("#FFFFFFB8", "#E9ECF6B3"), muted: P("#FFFFFF94", "#E9ECF68C"), accent: GOLD });
const { t, second, main, quiet, round, box, root } = S;

const pick = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), skip = ctx.state.on === today ? ctx.state.skip : 0, i = ((today + skip) % IDEAS.length + IDEAS.length) % IDEAS.length;
  return { today, skip, i, idea: IDEAS[i] };
};
const quoted = q => "“" + q + "”";
const longest = n => Math.max(...n.split(" ").map(w => w.length));

// The island in the sea: sky, a sand island, the sea over it, the floor (the ground), and a dot at the idea's depth.
// For an idea of the whole psyche, a gold circle around the island takes the dot's place.
const scene = (w, h, L, { sk, sb, cx, hw, py, labels }) => {
  const X = cx * w, R = Math.min(w, h) / 2 - 8, dy = { conscious: py + 0.6 * (sk - py), personal: (sk + sb) / 2, collective: (sb + 1) / 2 }[L];
  const isle = [["M", cx - hw, 1], ["C", cx - hw * 0.45, 0.62, cx - hw * 0.3, py, cx, py], ["C", cx + hw * 0.3, py, cx + hw * 0.45, 0.62, cx + hw, 1], ["Z"]];
  return ZStack({ align: "topLeading", width: w, height: h },
    Rectangle({ fill: SKY, width: w, height: sk * h }),
    Path({ d: isle, fill: LAND, width: w, height: h }),
    Rectangle({ fill: SEA, opacity: 0.86, width: w, height: (sb - sk) * h, offset: { x: 0, y: sk * h } }),
    L === "whole"
      ? Circle({ stroke: GOLD, lineWidth: 3, width: 2 * R, height: 2 * R, offset: { x: X - R, y: h / 2 - R }, accentable: true, label: "Circle around the whole psyche" })
      : ZStack({ width: 16, height: 16, offset: { x: X - 8, y: dy * h - 8 }, accentable: true, label: "Marked: " + LAYER[L] }, Circle({ fill: "#FFFFFF" }), Circle({ fill: DOT, width: 10, height: 10 })),
    labels ? VStack({ align: "leading", spacing: 0, padding: { leading: 20 } },
      t("conscious", 13, "semibold", { color: SKYINK, height: sk * h }),
      t("personal unconscious", 13, "semibold", { height: (sb - sk) * h }),
      t("collective unconscious", 13, "semibold", { height: (1 - sb) * h })) : null);
};

widget = {
  layout: 2,
  initialState: { skip: 0, on: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },   // a new idea at each midnight
  actions: {
    next(ctx) { const { today, skip } = pick(ctx); ctx.state.skip = (skip + 1) % IDEAS.length; ctx.state.on = today; },
    today(ctx) { ctx.state.skip = 0; ctx.state.on = null; },
  },
  leftOut: { small: ["today"] },
  render(ctx) {
    const f = ctx.family, { today, skip, i, idea } = pick(ctx), [name, L, meaning, quote, vol, para, ask] = idea;
    const base = { ...root, padding: 0, fullBleed: true, spacing: 0 };
    const label = skip ? "More Jung" : "Jung today";
    if (f === "small") return VStack({ ...base, align: "leading" },
      VStack({ align: "leading", spacing: 0, padding: { top: 16, leading: 20, trailing: 16 } },
        HStack({ height: 32, spacing: 0 }, second(label, 15, LEFT), round("arrow-right", "Next idea", "next")),
        t(name, longest(name) * 10.2 <= 119 ? 17 : 15, "bold", { lineLimit: 2, accentable: true, ...LEFT, padding: { trailing: 4 } })),
      Spacer({ minLength: 8 }),
      scene(ctx.width, 60, L, { sk: 0.24, sb: 0.55, cx: 0.8, hw: 0.16, py: 0.04 }));
    if (f === "medium") return HStack({ ...base, align: "top", spacing: 12 },
      VStack({ align: "leading", spacing: 0, padding: { top: 16, leading: 20, bottom: 20 }, ...FULL, frameAlign: "topLeading" },
        HStack({ height: 32, spacing: 8 }, second(label, 15, LEFT),
          round("arrow-counter-clockwise", "Today's idea", "today", undefined, { hidden: !skip }), round("arrow-right", "Next idea", "next")),
        t(name, name.length * 16.8 * 0.7 <= 255 ? 28 : 20, "bold", { minScale: 0.7, accentable: true, ...LEFT }),
        second(meaning, 15, { lineLimit: 2, ...LEFT, padding: { top: 4 } }),
        Spacer()),
      scene(52, ctx.height, L, { sk: 0.28, sb: 0.8, cx: 0.5, hw: 0.42, py: 0.1 }));
    const xl = f === "extraLarge";
    return VStack({ ...base, align: "leading" },
      scene(ctx.width, xl ? 130 : 112, L, { sk: 56 / (xl ? 130 : 112), sb: xl ? 0.8 : 0.82, cx: 0.76, hw: 0.18, py: 0.08, labels: true }),
      VStack({ align: "leading", spacing: 0, padding: { top: 12, leading: 20, trailing: 20, bottom: 20 }, ...FULL, frameAlign: "topLeading" },
        t(name, name.length * 16.8 <= 296 ? 28 : 20, "bold", { accentable: true, ...LEFT }),
        second(meaning, 15, { lineLimit: 2, ...LEFT, padding: { top: 4 } }),
        t(quoted(quote), 15, "regular", { lineLimit: 3, ...LEFT, padding: { top: 8 } }),
        second("Jung · Collected Works " + vol + ", §" + para, 13, { color: S.muted, ...LEFT, padding: { top: 8 } }),
        xl ? box({ ...LEFT, spacing: 4, padding: { vertical: 12, horizontal: 12 }, margin: { top: 16, horizontal: -4 } }, second("To reflect on", 13), t(ask, 15, "semibold", { lineLimit: 2, ...LEFT })) : null,
        Spacer({ minLength: 8 }),
        HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, main("Next idea", "next", undefined, { maxWidth: "infinity" }), quiet("Today", "today", undefined, { hidden: !skip }))));
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("waves", { font: 17, label: "Jung" }), Text(SHORT[pick(ctx).idea[1]], { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const [name, L] = pick(ctx).idea; return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Jung today", { font: 15, weight: "semibold", lineLimit: 1 }), Text(name, { font: 15, lineLimit: 1, minScale: 0.6 }), Text(LAYER[L], { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const n = pick(ctx).idea[0]; return Text(("Jung · " + n).length <= 24 ? "Jung · " + n : n); },
  },
};
