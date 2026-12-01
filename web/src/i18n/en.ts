import { PURPOSES } from "../data/derive";
import { ILO_2022 as ILO } from "../data/facts";
import type { Dictionary, PrologueSlide } from "./types";

const n = (v: number | null) => (v == null ? "—" : new Intl.NumberFormat("en-US").format(v));
const PURPOSE = { forcedLabour: "forced labour, servitude and slavery", sexualExploitation: "sexual exploitation", otherPurposes: "other purposes", organRemoval: "organ removal" };
const US_STAGE: Record<string, string> = { estimated: "people in modern slavery (estimate)", reported: "potential victims reported to the hotline", investigated: "federal investigations", prosecuted: "federal prosecutions", convicted: "traffickers convicted" };

/** One flower on the screens about children stands for this many children. */
const PER_FLOWER = 10000;
export const en: Dictionary = {
  lang: "en",
  accent: "orange",
  dir: "ltr",
  ui: {
    title: "404: HUMAN NOT FOUND",
    subtitle: "a live data installation on human trafficking",
    enter: "Enter · with sound",
    warning: "Contains loud sound, deep bass and flickering images",
    explain: "Explanation",
    start: "I've read it — show me",
    prompt: "Click to see it",
    pause: "Pause",
    resume: "Resume",
    back: "Back 10 s",
    prologueNext: "Next",
    prologueBegin: "Show me the data",
    now: "Now",
    meter: "Made from forced labour since you walked in:",
    again: "From the start",
    prologueSkip: "Skip",
    sound: "Sound",
    source: "Source",
  },
  prologue: (d) => {
    const ilo = `ILO / Walk Free / IOM, 2022`;
    const today = new Date();
    const perDay = Math.round(ILO.increaseSince2016 / (5 * 365.25) / 100) * 100;
    const unseen = d.detected ? Math.round(d.estimated / d.detected) - 1 : 0;
    const flowers = Math.round(ILO.childrenInForcedLabour / PER_FLOWER);
    const countingDays = d.estimated / 86400, years = Math.floor(countingDays / 365.25), months = Math.round((countingDays - years * 365.25) / 30.44);
    const oldest = d.survivors.find((s) => s.trafficking_type === "slavery" && s.source_date);
    const oldestYear = oldest ? Number(oldest.source_date!.slice(0, 4)) : null;
    const slides: (PrologueSlide | null)[] = [
      { text: "What you are about to see is not a story and not history.", after: "It is happening to real people, now, while you read these words. You cannot skip it." },
      { lead: `Today, ${today.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. Not once upon a time, not in the history books`, figure: n(d.estimated), text: "people belong to someone else.", after: "They are worked, sold and married by force. They cannot leave.", source: ilo },
      { lead: "And it is not shrinking", figure: `+${n(ILO.increaseSince2016)}`, text: "were added in just five years.", after: `On average, about ${n(perDay)} more people every day. Today too.`, source: `${ilo} · daily average is computed: 10 million over five years` },
      { lead: "Now think of a child you know", figure: n(ILO.childrenInForcedLabour), text: "children are in forced labour.", after: "More than half of them are sold for sex.", source: `${ilo} · every flower is ${n(PER_FLOWER)} children`, field: flowers, fieldOf: flowers, children: "near" },
      d.detected ? { lead: `And of all of them, in ${d.year}`, figure: n(d.detected), text: "were identified by authorities.", after: `For every person found, ${n(unseen)} nobody saw. Now watch them disappear.`, source: "UN SDG 16.2.2 (UNODC) · the ratio compares a global estimate with detections in reporting countries: an order of magnitude, not a rate" } : null,
    ];
    return slides.filter((s): s is PrologueSlide => s !== null);
  },
  epilogue: (d, v) => {
    const minutes = Math.max(1, Math.round(v.seconds / 60));
    const slides: (PrologueSlide | null)[] = [
      { lead: "You were here for", figure: `${n(minutes)}′`, text: minutes === 1 ? "one minute." : "minutes.", after: "In that time, nothing stopped." },
      { lead: "While you were here", figure: `$${n(Math.round(v.dollars))}`, text: "was made from forced labour.", after: "It goes on after you leave.", source: "ILO — Profits and Poverty, 2024 · a rate derived from the annual estimate" },
      v.voices ? { lead: "Of the people who waited for you to listen", figure: `${n(v.heard)} / ${n(v.voices)}`, text: v.heard === 0 ? "you heard no one." : v.heard >= v.voices ? "you heard them all." : "you heard only some.", after: v.heard >= v.voices ? "And these are only the ones who got out and spoke." : `${n(v.voices - v.heard)} were left with no one listening. And these are only the ones who got out and spoke.` } : null,
      { lead: "And outside", figure: n(d.estimated), text: "are still there.", after: "Now you know." },
      { text: "You can walk out of this room.", after: "They cannot." },
    ];
    return slides.filter((s): s is PrologueSlide => s !== null);
  },
  gate: { title: (left) => left === 1 ? "One person is still waiting for you to listen." : `${n(left)} people are still waiting for you to listen.`, text: "They got out alive and chose to speak, under their own names. If you go on now, they disappear unheard.", stay: "Stay and listen", leave: "Leave them" },
  act: {
    enter: "And now what?",
    title: "Now you know. What will you do with it?",
    promises: ["I will not say “it doesn’t happen here”.", "I will tell at least one person what I saw here today.", "If I see something that looks wrong, I will not look away. I will report it."],
    name: "Your name",
    sign: "I sign",
    signed: (name) => `${name}. It is in your name now.`,
    note: "This is not a petition. It is your promise. Your name is not stored or sent anywhere",
    count: (c) => c === 1 ? "1 person has already signed on this screen" : `${n(c)} people have already signed on this screen`,
    actionsTitle: "And now something real. Scan with your phone.",
    done: "Done",
  },
  voice: { hint: "Press a figure to hear them. Whoever is not heard disappears.", typeSex: "Trafficked for sexual exploitation", typeLabor: "Trafficked for forced labour", typeSlavery: "Enslaved", machine: "A machine voice reads their words, verbatim", replay: "Play again" },
  sceneName: {
    static: "Estimated / detected",
    matrix: "Countries × years",
    signal: "Purpose of exploitation",
    zoom: "USA: estimate → conviction",
    justice: "US federal cases",
    press: "News · last 24 hours",
    profit: "Profit, in real time",
    voices: "Voices",    origin: "Where they come from",
    sum: "Everything together",
  },
  sum: {
    field: (e) => `The whole field: ${n(e)} people in modern slavery (estimate)`,
    item: (id, count, less) => `${({ children: "Children in forced labour", records: "Everyone on record in the CTDC dataset, in 23 years", detected: "Victims identified in one year", cases: "US federal cases", articles: "Articles in the last 24 hours", voices: "The people who speak here" })[id]} · ${n(count)}${less ? " · less than one square" : ""}`,
  },
  usStage: { estimated: "estimated", reported: "reported", investigated: "investigated", prosecuted: "prosecuted", convicted: "convicted" },
  hud: {
    status: ({ stale, time }) => `${stale ? "cached · partial" : "live"}\nread ${time}`,
    static: ({ pixelUnit, field, left }) => `1 px = ${n(pixelUnit)} people\nfield ${n(field)} px` + (left == null ? "" : `\nleft ${n(left)}`),
    matrix: ({ rows, cols, year, silent }) => `${n(rows)} countries · ${n(cols)} years` + (silent == null ? "" : `\nsilent in ${year}: ${n(silent)}`),
    signal: (p) => PURPOSES.map((id) => `${PURPOSE[id]}: ${n(p[id])}`).join("\n"),
    zoom: ({ zoom, stages }) => `zoom ×${zoom.toFixed(1)}\n` + stages.map((s) => `${s.stage}: ${n(s.value)}`).join("\n"),
    justice: ({ count, total, date, stage }) => `releases ${n(count)} / ${n(total)}\n${date}` + (stage ? ` · ${stage}` : ""),
    press: ({ articles, headline, caption }) => `articles ${n(articles)}\nin headline ${n(headline)}\n${caption}`,
    profit: ({ dollarsPerPixel, dollars, share }) => `1 px = $${n(dollarsPerPixel)}\n$${n(dollars)}\nscreen ${(share * 100).toFixed(1)}% full`,
    origin: ({ unit, moving }) => `one mark = ${n(unit)} people\non the way: ${n(moving)}`,
    sum: ({ unit, cells }) => `one square = ${n(unit)} people\n${n(cells)} squares`,
  },
  scenes: {
    static: (d, { pixelUnit }) => ({
      title: "50 million people. How many are seen?",
      body: [
        `Every pixel of the noise is ${n(pixelUnit)} people living in modern slavery — ${n(d.estimated)} in total (global estimate, ${d.estimatedYear}).`,
        `The scan line erases everyone who is not seen. What stays lit, in orange, are the ${n(d.detected)} people authorities identified as trafficking victims in ${d.year}. Then: silence.`,
      ],
      legend: [{ color: "signal", label: "forced labour" }, { color: "cold", label: "forced marriage" }, { color: "alert", label: "identified" }],
      figures: [
        { value: n(d.estimated), label: "in modern slavery (estimate)" },
        { value: n(d.labour), label: "in forced labour" },
        { value: n(d.marriage), label: "in forced marriage" },
        { value: n(d.detected), label: `identified by authorities, ${d.year}` },
        { value: `1 : ${n(Math.round(d.estimated / Math.max(1, d.detected)))}`, label: "ratio" },
      ],
      caveat: `The estimate includes forced marriage; detections are summed over the ${n(d.reporting)} countries that reported. Not the same population — an order of magnitude of what gets seen, not a rate.`,
      source: "ILO / Walk Free / IOM (2022); UN SDG 16.2.2 (UNODC)",
    }),
    matrix: (d) => ({
      title: "The silence",
      body: [
        `Each row is a country (${n(d.countries.length)}), each column a year (${d.firstYear}–${d.lastYear}). Each barcode is the number of victims that country detected that year: more lines, more detections. Black means nothing was reported.`,
        `In orange: ${n(d.silent)} countries and territories with no figure at all for ${d.year}. Silence in the data is not an absence of victims.`,
      ],
      legend: [{ color: "signal", label: "victims detected" }, { color: "alert", label: `silent in ${d.year}` }],
      figures: [{ value: n(d.countries.length), label: "countries and territories" }, { value: n(d.silent), label: `with no figure for ${d.year}` }],
      caveat: "A high number mostly means a country that looks and reports — not necessarily more trafficking. Data from different types of source are not comparable.",
      source: "UN SDG API, indicator 16.2.2 (UNODC)",
    }),
    signal: (d) => ({
      title: `What they were trafficked for (${d.year})`,
      body: [
        "Four signals, top to bottom — one per purpose of exploitation. The height and frequency of each wave follow the number of victims detected. The bottom line, which barely moves, is organ removal.",
        "Each tick along a signal's baseline = 100 victims.",
      ],
      legend: [{ color: "alert", label: PURPOSE.forcedLabour }, { color: "signal", label: "other purposes" }],
      figures: PURPOSES.map((id) => ({ value: n(d.purposes[id]), label: PURPOSE[id] })),
      caveat: "Only countries that broke detections down by purpose; some report a total only.",
      source: "UN SDG API, indicator 16.2.2 (UNODC)",
    }),
    zoom: (d) => ({
      title: "United States: from estimate to conviction",
      body: [
        "A fall through nested squares. Each square's area is proportional to its number. The outer square is everyone living in slavery in the United States; the orange square that ends up filling the screen is the traffickers convicted.",
        d.peoplePerConviction ? `For every ${n(d.peoplePerConviction)} people in slavery, one trafficker was convicted.` : "",
      ],
      legend: [{ color: "signal", label: "stages" }, { color: "alert", label: "convicted" }],
      figures: d.us.map((s) => ({ value: n(s.value), label: `${US_STAGE[s.stage] ?? s.stage} (${s.period})` })),
      caveat: "Stages come from different years (2021, 2024, FY2025) and different units. An order of magnitude, not a conversion rate.",
      source: "Walk Free GSI 2023; National Human Trafficking Hotline; US State Dept. TIP Report 2026",
    }),
    justice: (d) => ({
      title: "Justice, one line at a time",
      body: [
        `Each line is one US Justice Department announcement on a federal trafficking case — ${n(d.cases.length)} of them, from ${d.cases[0]?.date ?? ""} to ${d.cases.at(-1)?.date ?? ""}. Time runs left to right.`,
        "The height of an orange line is the prison sentence (40 years or more, and life, reach the top), and the hit you hear gets harder the longer the sentence. A small mark under the baseline: the release mentions minors.",
      ],
      legend: [{ color: "alert", label: "sentenced" }, { color: "signal", label: "convicted" }, { color: "muted", label: "charged / pleaded" }],
      figures: [{ value: n(d.cases.length), label: "announcements" }, { value: n(d.sentencedYears), label: "years of prison sentenced" }, { value: n(d.lifeSentences), label: "life sentences" }],
      caveat: "Federal press releases only; sentences were extracted automatically and can be wrong. Charged is not convicted — the presumption of innocence applies.",
      source: "US Department of Justice — press releases API",
    }),
    press: (d) => ({
      title: "What the world sees",
      body: [
        `Strips cut from the images the press chose for ${n(d.articles.length)} articles in the last 24 hours that mentioned human trafficking or forced labour.`,
        `Only ${n(d.headlineArticles)} of them put it in the headline — those turn orange. Most of the images are logos, politicians and stock photos; almost never the people themselves.`,
      ],
      legend: [{ color: "alert", label: "in the headline" }, { color: "signal", label: "mentioned in the body" }],
      figures: [{ value: n(d.articles.length), label: "articles in 24 hours" }, { value: n(d.headlineArticles), label: "with it in the headline" }],
      caveat: "GDELT data, refreshed every 15 minutes. Images are linked from the outlets and never stored.",
      source: "GDELT DOC 2.0 API",
    }),
    profit: (d, { dollarsPerPixel, perSecond, secondsToFill }) => ({
      title: "Someone is profiting",
      body: [
        `Each white pixel is $${n(dollarsPerPixel)} of illegal profit from forced labour, at the real rate: US$${n(d.profitPerYear)} a year, about $${n(perSecond)} every second.`,
        `At that rate the whole screen fills in about ${n(secondsToFill)} seconds. The sound rises with it.`,
      ],
      legend: [{ color: "signal", label: `$${n(dollarsPerPixel)} per pixel` }],
      figures: [{ value: n(d.profitPerYear), label: "US$ per year" }, { value: n(perSecond), label: "US$ per second" }],
      caveat: "A rate derived from the annual estimate, not a live measurement.",
      source: "ILO — Profits and Poverty: The Economics of Forced Labour (2024)",
    }),
    voices: (d) => ({
      title: "In their words",
      body: ["After the noise, quiet. Each figure is a person who survived trafficking and chose to speak about it publicly, under their full name. The figures are made of 0s and 1s: the bits of their own name, which is all a database holds of a person.", "Nothing here happens by itself. Press a figure: a machine voice reads their words verbatim, and you see what kind of trafficking they went through, and their photograph if the source published one."],
      legend: [{ color: "signal", label: "already heard" }, { color: "alert", label: "speaking now" }],
      
      figures: [{ value: n(d.survivors.length), label: "survivors speaking under their own name" }],
      caveat: "Only entries approved by hand are shown.",
      source: `${n(new Set(d.survivors.map((s) => s.source_publisher)).size)} news outlets and organisations; each source link is kept in data/survivors.json`,
    }),
    origin: (d, { unit }) => {
      const o = d.origins!, pct = (x: number) => `${Math.round((x / o.withBoth) * 100)}%`;
      return {
        title: "Where they come from, and where to",
        body: [
          `On the left: the countries the identified victims are citizens of. On the right: the countries where they were exploited. Every moving mark is ${n(unit)} people on their way from one to the other, and the stream does not stop.`,
          `White marks crossed a border. Orange marks never left: ${pct(o.home)} of the people on record were exploited in their own country. It does not only happen “over there”.`,
        ],
        legend: [{ color: "signal", label: "exploited in another country" }, { color: "alert", label: "exploited at home" }],
        figures: [{ value: n(o.records), label: `records, ${o.years[0]}–${o.years[1]}` }, { value: pct(o.abroad), label: "exploited abroad" }, { value: pct(o.home), label: "exploited at home" }],
        caveat: `The dataset only holds people who were identified and assisted by a partner organisation, so a country shows up often where a partner works (IOM in Ukraine and Moldova, the Polaris hotline in the US). The records are synthetic: they keep the statistics, but no row is a real person. Countries are hidden in most records; the percentages come from the ${n(o.withBoth)} records where both are known.`,
        source: "CTDC — Global Synthetic Dataset v2026 (IOM, Polaris, A21, RecollectiV, OTSH)",
      };
    },
    sum: (d) => ({
      title: "Everything together, on one scale",
      body: [
        `The whole grey field is the global estimate: ${n(d.estimated)} people. Every square is the same number of people.`,
        "Inside it, one after another and on that same scale, everything you have seen lights up: the children, everyone on record anywhere, those identified in one year, the cases, today's articles, and the people who speak here.",
        "What stays grey is everyone nobody has counted.",
      ],
      legend: [{ color: "muted", label: "the global estimate" }, { color: "signal", label: "children in forced labour" }, { color: "alert", label: `identified in ${d.year}` }],
      figures: [{ value: n(d.estimated), label: "the estimate" }, { value: n(d.detected), label: `identified in ${d.year}` }, { value: n(d.survivors.length), label: "speak here" }],
      caveat: "The numbers come from different sources and years and do not add up: the children are part of the estimate, and cases and articles are not people. They are shown together only to compare size.",
      source: "ILO / Walk Free / IOM (2022); UN SDG 16.2.2 (UNODC); CTDC; US DOJ; GDELT",
    }),
  },
};
