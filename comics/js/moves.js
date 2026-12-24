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
  // arrows draw quickly (twice the pace of the first 600 ms); the whole page also plays at play.js's SPEED
  CC.ZOOM_MS = 700;  // the camera's way in, and its way back out (play.js draws them)
  const APPEAR_MS = { fade: 400, pop: 350, draw: 300, slam: 450, slide: 600 };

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
  CC.registerMove("nod", { targets: "drawing", settings: times, dur: cycles(600), notes: "A small dip, like a nod (times: how many, default 1). Ends where it started." });
  CC.registerMove("shake", { targets: "drawing", settings: times, dur: cycles(600), notes: "A side-to-side wobble, like shaking the head no. Ends where it started." });
  CC.registerMove("jump", { targets: "drawing", settings: times, dur: cycles(500), notes: "A jump in surprise or joy. Ends where it started." });
  CC.registerMove("tremble", { targets: "drawing", settings: times, dur: cycles(600), notes: "A fast tremble, for fear or cold. Ends where it started." });
  CC.registerMove("talk", { targets: "drawing", settings: times, dur: cycles(400), notes: "A small bounce, as when speaking. Ends where it started." });
  CC.registerMove("look", { targets: "person", dur: 900, notes: "The person turns to face the other way, then back." });
  CC.registerMove("focus", { targets: "drawing", settings: { zoom: { type: "number", min: 1.2, max: 3 }, hold: { type: "number", min: 0, max: 5 } },
    dur: (set) => 2 * CC.ZOOM_MS + 1000 * (set.hold === undefined ? 1.2 : set.hold),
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

  // ------------------------------------------------------------ tied labels
  // A label (pill, text, stamp, burst) belongs to the drawing it sits on or just beside; an arrow to
  // the drawings its ends point at. Tied things arrive with their drawing and move with it.
  const TIE = 24;
  const LABELS = ["pill", "text", "stamp", "burst"];
  const isDrawing = (it) => isObj(it) && ["asset", "cast"].includes(it.kind || "asset");
  const num = (v) => typeof v === "number" && Number.isFinite(v);

  // panelWidth (optional): a drawing at least 60% as wide as the panel is a backdrop (a ground strip,
  // a street, a room) and owns a label only when nothing else is near it
  CC.tieLabels = function (items, boxes, keys, panelWidth) {
    const out = {}, list = Array.isArray(items) ? items : [], bx = Array.isArray(boxes) ? boxes : [];
    const drawings = list.map((it, i) => i).filter((i) => isDrawing(list[i]) && bx[i]);
    const backdrop = (b) => num(panelWidth) && b.w >= 0.6 * panelWidth;
    // the drawing the label sits on or beside: not a backdrop if anything else qualifies, then the smallest
    // box, then the nearer centre. A name pill under a person belongs to the person, not the ground it lies on.
    const near = (x, y) => {
      let best, rank = [Infinity, Infinity, Infinity];
      for (const i of drawings) {
        const b = bx[i];
        if (x < b.x - TIE || x > b.x + b.w + TIE || y < b.y - TIE || y > b.y + b.h + TIE) continue;
        const r = [backdrop(b) ? 1 : 0, b.w * b.h, Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2))];
        if (r[0] < rank[0] || (r[0] === rank[0] && (r[1] < rank[1] || (r[1] === rank[1] && r[2] < rank[2])))) { rank = r; best = i; }
      }
      return best;
    };
    list.forEach((it, i) => {
      if (!isObj(it)) return;
      if (LABELS.includes(it.kind) && num(it.x) && num(it.y)) {
        const d = near(it.x, it.y);
        if (d !== undefined) out[i] = [d];
      } else if (it.kind === "arrow") {
        const to = [];
        for (const end of [it.from, it.to]) {
          let d;
          if (isObj(end) && typeof end.item === "string") d = keys && keys[end.item] !== undefined && isDrawing(list[keys[end.item]]) ? keys[end.item] : undefined;
          else if (Array.isArray(end) && num(end[0]) && num(end[1])) d = near(end[0], end[1]);
          if (d !== undefined && !to.includes(d)) to.push(d);
        }
        if (to.length) out[i] = to;
      }
    });
    return out;
  };

  // ------------------------------------------------------------ the timeline
  const GAP = 150, BUBBLE_GAP = 500, ANSWER_GAP = 350;
  const ANSWER_MS = { pop: 750, slam: 850 };  // a burst blowing up, a stamp crashing down (play.js draws them)
  const SCENERY = ["buildings", "scenery"];

  function categoryOf(item, castAssets) {
    const name = (item.kind || "asset") === "cast" ? castAssets.get(item.who) : item.asset;
    const def = typeof name === "string" ? CC.get(name) : null;
    return def ? def.category : null;
  }

  // how an item shows up when nothing says otherwise
  function defaultStyle(item, castAssets) {
    switch (item.kind) {
      case "arrow": return "draw";
      case "stamp": return "slam";
      case "pill": case "text": return "fade";
      case "burst": case "bubble": case "card": return "pop";
      default: return itemSort(item, castAssets) === "person" ? "slide" : categoryOf(item, castAssets) === "charts" ? "fade" : "pop";
    }
  }

  // A panel as timed steps: { steps, initial, total, directed }.
  // steps: { move, target (item index or null), tied (labels that move with it), set (settings), start, dur } in ms;
  // initial: each item's state before anything plays ({ hidden, dx, dy, pose, face }); the finished page is the panel itself.
  CC.playTimeline = function (data, panelIndex, opts = {}) {
    const empty = { steps: [], initial: {}, total: 0, directed: false };
    const panels = isObj(data) && Array.isArray(data.panels) ? data.panels.slice(0, LIM.panels) : [];
    const panel = panels[panelIndex];
    if (!isObj(panel) || !Array.isArray(panel.items)) return empty;
    const items = panel.items.slice(0, LIM.items);
    const boxes = (opts && opts.boxes) || CC.panelBoxes(data, panelIndex);
    const castAssets = new Map((Array.isArray(data.cast) ? data.cast : []).filter(isObj).map((c) => [c.id, c.asset]));
    const W = CC.own(CC.WIDTH, panel.width) || 400;
    const keys = CC.panelKeys(items), ties = CC.tieLabels(items, boxes, keys, W);
    const initial = {}, raw = [];
    const state = (i) => (initial[i] = initial[i] || {});
    const add = (move, target, set = {}, extra = {}) => { const s = Object.assign({ move, target, tied: [], set }, extra); raw.push(s); return s; };

    // labels tied to a drawing, and arrows waiting on drawings that haven't arrived yet
    const tiedTo = {};
    for (const [l, ds] of Object.entries(ties)) for (const d of ds) (tiedTo[d] = tiedTo[d] || []).push(+l);
    const arrived = new Set(), shown = new Set();
    const showLabel = (l) => { if (shown.has(l)) return; shown.add(l); state(l).hidden = true; add("appear", l, { style: defaultStyle(items[l], castAssets) }, { auto: true }); };
    // a drawing has arrived: its labels follow (or, when it moves in, move along with it)
    const arrive = (d, step, movesIn, skip) => {
      arrived.add(d);
      for (const l of tiedTo[d] || []) {
        if (skip.has(l) || shown.has(l)) continue;
        const arrow = items[l].kind === "arrow";
        if (arrow) { if (ties[l].every((x) => arrived.has(x) || !moving.has(x))) showLabel(l); else state(l).hidden = true; continue; }
        if (movesIn && step) { shown.add(l); step.tied.push(l); const s = initial[d] || {}; if (s.dx) state(l).dx = s.dx; if (s.dy) state(l).dy = s.dy; }
        else showLabel(l);
      }
    };
    // where a drawing starts when it comes in from a side
    const offside = (i, side) => {
      const b = boxes[i] || { x: num(items[i].x) ? items[i].x : 0, y: 0, w: 0, h: 0 };
      const H = Math.min(800, Math.max(100, num(panel.height) ? panel.height : 280));
      const s = side || (b.x + b.w / 2 < W / 2 ? "left" : "right");
      if (s === "left") return { dx: -(b.x + b.w) - 10 };
      if (s === "right") return { dx: W - b.x + 10 };
      if (s === "top") return { dy: -(b.y + b.h) - 10 };
      return { dy: H - b.y + 10 };
    };

    const play = Array.isArray(panel.play) ? panel.play.slice(0, LIM.playSteps) : [];
    const directed = play.length > 0;
    let moving = new Set();
    if (directed) {
      // only steps the checker accepts
      const good = play.filter((step) => !CC.checkPlay(Object.assign({}, panel, { items, play: [step] }), 0, castAssets).some((e) => e.code.startsWith("play-")));
      const listed = new Set(), targets = good.map((step) => targetOf(step, items));
      targets.forEach((t) => { if (t !== null && t >= 0) listed.add(t); });
      good.forEach((step, k) => { if (["appear", "enter", "walk"].includes(step.do) && targets[k] >= 0) moving.add(targets[k]); });
      good.forEach((step, k) => {
        const t = targets[k] === null ? null : targets[k];
        const set = {};
        for (const key of Object.keys(step)) if (!STEP_KEYS.includes(key) && key !== "with") set[key] = step[key];
        const s = add(step.do, t, set, step.with === "prev" ? { withPrev: true } : {});
        if (step.do === "appear") { state(t).hidden = true; if (!set.style) set.style = defaultStyle(items[t], castAssets); }
        const placedYet = (i) => initial[i] && (initial[i].dx !== undefined || initial[i].dy !== undefined);
        if (step.do === "enter" && !placedYet(t)) Object.assign(state(t), offside(t, set.from));
        if (step.do === "walk" && !placedYet(t)) Object.assign(state(t), set.from_x !== undefined ? { dx: set.from_x - items[t].x } : offside(t));
        if ((step.do === "pose" || step.do === "face") && state(t)[step.do] === undefined) state(t)[step.do] = set.from;
        if (["appear", "enter", "walk"].includes(step.do) && isDrawing(items[t])) arrive(t, s, step.do !== "appear", listed);
      });
      // bubbles and cards the list never mentions appear last, in order
      items.forEach((it, i) => {
        if (isObj(it) && (it.kind === "bubble" || it.kind === "card") && !listed.has(i)) { state(i).hidden = true; add("appear", i, { style: "pop" }, { auto: true }); }
      });
    } else {
      const sceneryOrNot = (i) => isDrawing(items[i]) && SCENERY.includes(categoryOf(items[i], castAssets));
      moving = new Set(items.map((it, i) => i).filter((i) => isDrawing(items[i]) && !sceneryOrNot(i)));
      // labels tied only to scenery count as untied
      for (const l of Object.keys(ties)) if (ties[l].every((d) => !moving.has(d))) delete ties[l];
      for (const d of Object.keys(tiedTo)) if (!moving.has(+d)) delete tiedTo[d];
      // an issue panel's answer (its YES/NO bursts and stamps) comes first, and dramatically
      if (panel.role === "issue") items.forEach((it, i) => {
        if (!isObj(it) || (it.kind !== "burst" && it.kind !== "stamp")) return;
        shown.add(i);
        state(i).hidden = true;
        add("appear", i, { style: it.kind === "stamp" ? "slam" : "pop" });
      });
      items.forEach((it, i) => {
        if (!moving.has(i)) return;
        state(i).hidden = true;
        add("appear", i, { style: defaultStyle(it, castAssets) });
        arrive(i, null, false, new Set());
      });
      items.forEach((it, i) => {
        if (isObj(it) && (LABELS.includes(it.kind) || it.kind === "arrow") && !ties[i] && !shown.has(i)) showLabel(i);
      });
      items.forEach((it, i) => {
        if (!isObj(it) || (it.kind !== "bubble" && it.kind !== "card")) return;
        state(i).hidden = true;
        add("appear", i, { style: "pop" });
        const ref = it.kind === "bubble" && isObj(it.tail) ? (typeof it.tail.item === "string" ? it.tail.item : isObj(it.tail.to) ? it.tail.to.item : undefined) : undefined;
        const who = typeof ref === "string" ? keys[ref] : undefined;
        if (who !== undefined && isDrawing(items[who])) add("talk", who, {}, { withPrev: true });
      });
    }

    // times: one after another, or alongside the step before ("with": "prev"). "The step before" is
    // one the writer (or automatic play) wrote, never a label step added for it in between.
    let cursor = 0, prevStart = 0, end = 0;
    const steps = [];
    for (const s of raw) {
      const move = CC.getMove(s.move);
      const kind = s.move === "appear" && s.target !== null && isObj(items[s.target]) ? items[s.target].kind : null;
      // the answer (a YES/NO burst or a stamp) lands with a longer, dramatic entrance and a beat after it
      const answer = (kind === "burst" || kind === "stamp") && CC.own(ANSWER_MS, s.set.style) !== undefined;
      const dur = num(s.set.seconds) ? 1000 * CC.clamp(s.set.seconds, 0.1, 5)
        : answer ? ANSWER_MS[s.set.style] : (typeof move.dur === "function" ? move.dur(s.set) : move.dur);
      const start = s.withPrev && steps.length ? prevStart : cursor;
      if (start >= LIM.playMs) break;
      if (!s.auto) prevStart = start;
      end = Math.max(end, start + dur);
      const bubble = kind === "bubble" || kind === "card";
      cursor = Math.max(cursor, start + dur + (bubble ? BUBBLE_GAP : answer ? ANSWER_GAP : GAP));
      const out = { move: s.move, target: s.target, tied: s.tied, set: s.set, start, dur };
      if (s.auto) out.auto = true;
      steps.push(out);
    }
    return { steps, initial, total: Math.min(end, LIM.playMs), directed };
  };

  // ------------------------------------------------------------ the camera, where only part of a panel shows
  // On a phone a wide panel sits in a frame that shows `view` of its W units. This plans where the frame looks
  // while the page plays: [{ at, dur, x }], x being its left edge, one move at a time. It goes to whatever
  // speaks, answers, is zoomed in on or comes in, but only when that is not in view already: a camera that
  // keeps still, or takes its time, is easy to watch; a screen's width in a third of a second looks like jitter.
  // One move takes in as many of the next moments as fit in the frame together, so a talk between two
  // people side by side is watched from one spot.
  const SEEN = 14;     // room an item needs at the frame's sides to count as in view
  const LATE = 400;    // how late the camera may arrive when moments follow each other closely
  const LINGER = 250;  // how long words stay before it leaves them
  const SOON = 1200;   // drawings that pop up aren't worth a look when words elsewhere need the camera this soon after
  const moveMs = (d) => Math.min(1350, 560 + 1.9 * d);
  CC.cameraPath = function (steps, items, boxes, view, W) {
    const last = Math.max(0, W - view), looks = [];
    const span = (i) => {
      const it = items[i], b = boxes[i];
      if (it.kind !== "bubble" && it.kind !== "card") return b ? [b.x, b.x + b.w] : null;
      const x = num(it.x) ? it.x : 0;
      return [x, x + (num(it.w) ? it.w : 120)];
    };
    for (const s of steps.slice().sort((a, b) => a.start - b.start)) {
      const item = s.target === null ? null : items[s.target];
      if (!isObj(item)) continue;
      const end = s.start + s.dur, zoom = s.move === "focus";
      const said = s.move === "appear" && ["bubble", "card", "stamp", "burst"].includes(item.kind);
      const comes = !said && !s.auto && ["enter", "walk", "appear"].includes(s.move);
      let box = span(s.target);
      if (!box || !(zoom || said || comes)) continue;
      // someone who comes in brings their name along: show both, if both fit
      for (const l of comes ? s.tied : []) {
        const b = span(l), both = b && [Math.min(box[0], b[0]), Math.max(box[1], b[1])];
        if (both && both[1] - both[0] <= view - 2 * SEEN) box = both;
      }
      const mid = (box[0] + box[1]) / 2;
      if (box[1] - box[0] > view - 2 * SEEN) {
        if (comes) continue;  // scenery
        box = [mid - view / 4, mid + view / 4];  // too wide to fit: its middle
      }
      // from where it is in view: the frame's left edge between lo and hi (at the panel's own ends, no room is needed)
      const lo = CC.clamp(box[1] - view + SEEN, 0, last), hi = CC.clamp(box[0] - SEEN, 0, last);
      looks.push({ lo: Math.min(lo, hi), hi: Math.max(lo, hi), best: mid - view / 2, comes, pops: comes && s.move === "appear", start: s.start, end,
        due: zoom ? s.start : said ? s.start + 150 : end,
        // it stays with a zoom until that pulls back, and with words for a moment
        leave: zoom ? end - Math.min(CC.ZOOM_MS, s.dur / 2) : said ? end + LINGER : 0 });
    }
    const path = [];
    let x = 0, free = 0;  // where it looks, and from when it may leave
    looks.forEach((k, i) => {
      if (x < k.lo || x > k.hi) {
        let { lo, hi } = k, n = i + 1;
        for (; n < looks.length && Math.max(lo, looks[n].lo) <= Math.min(hi, looks[n].hi); n++) { lo = Math.max(lo, looks[n].lo); hi = Math.min(hi, looks[n].hi); }
        const to = CC.clamp(k.best, lo, hi), far = Math.abs(to - x), at = Math.max(free, k.due - moveMs(far));
        const next = looks[n];  // the first one that needs another spot
        const passing = (k.comes && at > (k.start + k.end) / 2) ||
          (next && !next.comes && next.due - looks[n - 1].end < SOON && looks.slice(i, n).every((l) => l.pops));
        if (!passing && far > SEEN) {
          const dur = Math.max(0.7 * moveMs(far), Math.min(moveMs(far), k.due + LATE - at));
          path.push({ at, dur, x: to });
          x = to;
          free = at + dur;
        }
      }
      free = Math.max(free, k.leave);
    });
    return path;
  };
})(CC);

if (typeof module !== "undefined") module.exports = CC;
