/* Play mode, the pure part: the moves a panel's "play" list may use, the checker for play lists,
   and (below) the timeline that turns a panel into timed steps. Runs in Node and the browser;
   the player itself is play.js. */
var CC = (typeof window !== "undefined" ? window : globalThis).CC ||
  ((typeof window !== "undefined" ? window : globalThis).CC = {});

(function (CC) {
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const LIM = CC.LIMITS;

  // ------------------------------------------------------------ the moves
  const REG = Object.create(null), ORDER = [];
  // def: { targets: "person" | "drawing" | "item" | "none", settings: { key: spec }, dur: ms | (set) => ms, notes }
  // spec: { type: "enum", values: [...] | () => [...] } or { type: "number", min, max }
  CC.registerMove = function (name, def) {
    REG[name] = Object.assign({ targets: "none", settings: {}, dur: 500, notes: "" }, def, { name });
    if (!ORDER.includes(name)) ORDER.push(name);
    return REG[name];
  };
  CC.getMove = (name) => (typeof name === "string" ? CC.own(REG, name) : undefined);
  CC.moveNames = () => ORDER.slice();
  const valuesOf = (spec) => (typeof spec.values === "function" ? spec.values() : spec.values) || [];
  CC.moveCatalog = () => ORDER.map((n) => {
    const m = REG[n], settings = {};
    for (const [k, s] of Object.entries(m.settings)) settings[k] = s.type === "enum" ? { type: "enum", values: valuesOf(s).slice() } : Object.assign({}, s);
    return { name: n, targets: m.targets, settings, notes: m.notes };
  });

  const personOption = (k) => () => { const d = CC.get("person"); return d && Array.isArray(d.options[k]) ? d.options[k] : []; };
  const times = { times: { type: "number", min: 1, max: 5 } };
  const cycles = (ms) => (set) => ms * (set.times || 1);
  const APPEAR_MS = { fade: 400, pop: 350, draw: 600, slam: 450, slide: 600 };

  CC.registerMove("enter", { targets: "drawing", settings: { from: { type: "enum", values: ["left", "right", "top", "bottom"] } }, dur: 700,
    notes: "Slides in from off the panel to its place. from: the side it comes from (default: the nearer side)." });
  CC.registerMove("walk", { targets: "person", settings: { from_x: { type: "number", min: -LIM.coord, max: LIM.coord } }, dur: 1200,
    notes: "The person walks to its place, legs stepping. from_x: the x it starts from (default: just off the nearer side)." });
  CC.registerMove("appear", { targets: "item", settings: { style: { type: "enum", values: Object.keys(APPEAR_MS) } }, dur: (set) => APPEAR_MS[set.style] || 400,
    notes: "Shows the item at this point in the story. style: fade, pop, draw (arrows draw themselves), slam (stamps) or slide; the default suits the item. Use it on a bubble or card to time it." });
  CC.registerMove("pose", { targets: "person", settings: { from: { type: "enum", values: personOption("pose") } }, dur: 600,
    notes: "The person starts in pose 'from' and moves into the pose the panel gives it (arms swing; sitting, kneeling or lying fades across)." });
  CC.registerMove("face", { targets: "person", settings: { from: { type: "enum", values: personOption("face") } }, dur: 400,
    notes: "The person starts with face 'from' and changes to the face the panel gives it." });
  CC.registerMove("nod", { targets: "drawing", settings: times, dur: cycles(600), notes: "A small dip, times times (default 1). Ends where it started." });
  CC.registerMove("shake", { targets: "drawing", settings: times, dur: cycles(600), notes: "A side-to-side wobble, like shaking the head no. Ends where it started." });
  CC.registerMove("jump", { targets: "drawing", settings: times, dur: cycles(500), notes: "A jump in surprise or joy. Ends where it started." });
  CC.registerMove("tremble", { targets: "drawing", settings: times, dur: cycles(600), notes: "A fast tremble, for fear or cold. Ends where it started." });
  CC.registerMove("talk", { targets: "drawing", settings: times, dur: cycles(400), notes: "A small bounce, as when speaking. Ends where it started." });
  CC.registerMove("look", { targets: "person", dur: 900, notes: "The person turns to face the other way, then back." });
  CC.registerMove("focus", { targets: "drawing", settings: { zoom: { type: "number", min: 1.2, max: 3 }, hold: { type: "number", min: 0, max: 5 } },
    dur: (set) => 1200 + 1000 * (set.hold === undefined ? 1.2 : set.hold),
    notes: "The camera zooms in on the target (zoom 1.2 to 3, default 1.8), holds for hold seconds (default 1.2), then pulls back to the whole panel. Bubbles fade out while it is zoomed in." });
  CC.registerMove("wait", { targets: "none", dur: 500, notes: "A pause (seconds, default 0.5)." });

  // settings every step may have, besides its move's own
  const COMMON = { with: { type: "enum", values: ["prev"] }, seconds: { type: "number", min: 0.1, max: 5 } };
  const STEP_KEYS = ["do", "who", "id"];

  // ------------------------------------------------------------ targets
  // every id, and every cast member (its first item), to the item's index; refs and tails use these
  CC.panelKeys = function (items) {
    const keys = Object.create(null), list = Array.isArray(items) ? items : [];
    list.forEach((it, i) => { if (isObj(it) && typeof it.id === "string" && it.id && keys[it.id] === undefined) keys[it.id] = i; });
    list.forEach((it, i) => { if (isObj(it) && it.kind === "cast" && typeof it.who === "string" && keys[it.who] === undefined) keys[it.who] = i; });
    return keys;
  };

  // a step's target: the item with that id, or the panel's first item for that cast member.
  // null when the step names none, -1 when it names one that isn't in the panel.
  function targetOf(step, items) {
    if (step.id !== undefined) return items.findIndex((it) => isObj(it) && it.id === step.id);
    if (step.who !== undefined) return items.findIndex((it) => isObj(it) && it.kind === "cast" && it.who === step.who);
    return null;
  }

  // what kind of thing an item is, for a move's targets ("person" also counts as a drawing)
  function itemSort(item, castAssets) {
    if (!isObj(item)) return "other";
    const kind = item.kind || "asset";
    if (kind === "cast") return castAssets.get(item.who) === "person" ? "person" : "drawing";
    if (kind === "asset") return item.asset === "person" ? "person" : "drawing";
    return "other";
  }
  const fits = (targets, sort) => targets === "item" || (targets === "drawing" && sort !== "other") || (targets === "person" && sort === "person");

  // ------------------------------------------------------------ the checker
  function checkValue(spec, v) {
    if (spec.type === "enum") return valuesOf(spec).includes(v) ? null : `must be one of ${valuesOf(spec).join(", ")}`;
    return typeof v === "number" && Number.isFinite(v) && v >= spec.min && v <= spec.max ? null : `must be a number from ${spec.min} to ${spec.max}`;
  }

  // castAssets: a Map of cast id -> its drawing name (from the comic's cast list)
  CC.checkPlay = function (panel, pn, castAssets) {
    const out = [], items = isObj(panel) && Array.isArray(panel.items) ? panel.items : [];
    const say = (code, msg) => out.push({ panel: pn, item: null, code, msg });
    const seen = Object.create(null);
    for (const it of items) {
      if (!isObj(it) || typeof it.id !== "string" || !it.id) continue;
      if (seen[it.id]) { say("dup-id", `two items in this panel have the id "${it.id}"; give each its own id`); continue; }
      seen[it.id] = true;
    }
    if (!isObj(panel) || panel.play === undefined) return out;
    if (!Array.isArray(panel.play)) { say("play-not-list", '"play" must be a list of steps'); return out; }
    if (panel.play.length > LIM.playSteps) { say("play-too-long", `a play list can have at most ${LIM.playSteps} steps (this one has ${panel.play.length})`); return out; }
    const cast = castAssets instanceof Map ? castAssets : new Map();
    panel.play.forEach((step, k) => {
      const tell = (code, msg) => say(code, `play step ${k + 1}: ${msg}`);
      if (!isObj(step)) return tell("play-unknown-move", "each step must be an object with a move in \"do\"");
      const move = CC.getMove(step.do);
      if (!move) return tell("play-unknown-move", `there is no move "${step.do}" (moves: ${ORDER.join(", ")})`);
      const t = targetOf(step, items);
      if (move.targets === "none") {
        if (t !== null) return tell("play-wrong-target", `${step.do} takes no target; remove "who"/"id"`);
      } else if (t === null) {
        return tell("play-no-target", `${step.do} needs a target: "who" (a cast id) or "id" (an item's id)`);
      } else if (t < 0) {
        return tell("play-unknown-target", step.id !== undefined ? `no item in this panel has the id "${step.id}"` : `cast member "${step.who}" is not in this panel`);
      } else if (!fits(move.targets, itemSort(items[t], cast))) {
        return tell("play-wrong-target", `${step.do} works on ${move.targets === "person" ? "a person" : "a drawing"}, not on item ${t + 1}`);
      }
      for (const [key, v] of Object.entries(step)) {
        if (STEP_KEYS.includes(key)) continue;
        const spec = CC.own(move.settings, key) || CC.own(COMMON, key);
        if (!spec) return tell("play-bad-value", `${step.do} has no setting "${key}" (its settings: ${Object.keys(move.settings).concat(Object.keys(COMMON)).join(", ")})`);
        const problem = checkValue(spec, v);
        if (problem) return tell("play-bad-value", `${key} ${problem}`);
      }
      return null;
    });
    return out;
  };

  CC.playTargetOf = targetOf;
  CC.playItemSort = itemSort;
})(CC);

if (typeof module !== "undefined") module.exports = CC;
