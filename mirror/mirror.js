import { localizeCoach, localizeShell } from "./mirror-zh.js";
import { runWithoutCamera } from "./takes.js";
const zh = window.stmLang === "zh";
const t = window.stmT || ((english, chinese) => zh ? chinese : english);

document.title = t("Facial Expression Practice","表情练习") + " · Speak Too Much";
const say = name => { try { window.stmCue?.(name); } catch {} };

// coach.mjs
var exercises = [
  {
    id: "happy",
    name: "Happy",
    scene: "A friend waves you over on the first day of school.",
    line: "You saved me a seat!",
    direction: "Lift the corners of your mouth. Let your eyes crinkle on “seat.”",
    targets: ["smile", "narrow"],
    repeat: "Try it again. Let the smile arrive before the first word."
  },
  {
    id: "sad",
    name: "Sad",
    scene: "It’s your first breakfast since your roommate moved out.",
    line: "I still set out two cups.",
    direction: "Lift the inner ends of your brows. Let your lip corners dip on “two.”",
    targets: ["inner", "dip"],
    repeat: "Say it once more. Hold the look for a beat after “cups.”"
  },
  {
    id: "angry",
    name: "Angry",
    scene: "Someone shared a secret you trusted them with.",
    line: "You promised you wouldn’t tell.",
    direction: "Draw your brows down. Narrow your eyes slightly on “promised.”",
    targets: ["lower", "narrow"],
    repeat: "Repeat it more quietly. Keep the emphasis on “promised.”"
  },
  {
    id: "frustrated",
    name: "Frustrated",
    scene: "The printer jams again with one page left.",
    line: "I just fixed that.",
    direction: "Press your lips together before you speak. Pull your brows down on “just.”",
    targets: ["press", "lower"],
    repeat: "Try a pause after “just.” Let your brows relax on “that.”"
  },
  {
    id: "jealous",
    name: "Jealous",
    scene: "Your friend gets the part you wanted.",
    line: "They picked you? Again?",
    direction: "Glance to one side. Look back with a small smile on “again.”",
    targets: ["side", "smile"],
    repeat: "Try a shorter glance. Save the smile for the second question."
  },
  {
    id: "surprised",
    name: "Surprised",
    scene: "The announcer reads your team’s name.",
    line: "Wait. We won?",
    direction: "Lift your brows on “wait.” Let your jaw drop a little before “we.”",
    targets: ["lift", "open"],
    repeat: "Try the same line with the brow lift a beat earlier."
  },
  {
    id: "curious",
    name: "Curious",
    scene: "You spot a tiny door in the library.",
    line: "What’s behind that door?",
    direction: "Glance sideways at the door. Raise your brows as you turn back.",
    targets: ["side", "lift"],
    repeat: "Ask again. Hold the brow lift while you wait for an answer."
  },
  {
    id: "proud",
    name: "Proud",
    scene: "Someone stops to admire the boat you built.",
    line: "I built it myself.",
    direction: "Raise your brows on “I.” Add a small smile on “myself.”",
    targets: ["lift", "smile"],
    repeat: "Try it again with a smaller smile. Let it linger after “myself.”"
  },
  {
    id: "nervous",
    name: "Nervous",
    scene: "You’re about to step onto the stage.",
    line: "They’re calling my name.",
    direction: "Glance down at your notes. Look up and widen your eyes on “name.”",
    targets: ["down", "wide"],
    repeat: "Repeat it. Look up a little sooner and take a breath before “name.”"
  },
  {
    id: "disgusted",
    name: "Disgusted",
    scene: "You open a lunch box that’s been in your bag all week.",
    line: "What is that smell?",
    direction: "Narrow your eyes. Lift your upper lip slightly on “smell.”",
    targets: ["narrow", "lip"],
    repeat: "Say it again. Let your upper lip move before you ask the question."
  },
  {
    id: "skeptical",
    name: "Skeptical",
    scene: "Your brother says the dog ate your last cookie.",
    line: "The dog opened the jar?",
    direction: "Lift one brow if you can. Narrow your eyes a little on “jar.”",
    targets: ["lift", "narrow"],
    repeat: "Try moving the brow lift to “dog.” Listen for the change in emphasis."
  },
  {
    id: "amazed",
    name: "Amazed",
    scene: "You reach the edge of a huge canyon.",
    line: "It goes on forever.",
    direction: "Widen your eyes before speaking. Round your lips on “goes.”",
    targets: ["wide", "round"],
    repeat: "This time, pause after “goes.” Let your eyes take in the view."
  },
  {
    id: "worried",
    name: "Worried",
    scene: "Your friend is late and the bus is about to leave.",
    line: "Why hasn’t she called?",
    direction: "Lift your inner brows on “why.” Press your lips together after “called.”",
    targets: ["inner", "press"],
    repeat: "Repeat the question. Leave a beat of silence at the end."
  },
  {
    id: "excited",
    name: "Excited",
    scene: "Your trip is starting a day early.",
    line: "We leave tomorrow!",
    direction: "Widen your eyes on “we.” Break into a smile on “tomorrow.”",
    targets: ["wide", "smile"],
    repeat: "Say it again. Start small and save the biggest change for “tomorrow.”"
  }
];
var cues = {
  lift: ["your brows rose", "Lift your brows a little.", "Raised", 0.44],
  inner: ["your inner brows rose", "Lift the inner ends of your brows.", "Inner lift", 0.42],
  lower: ["your brows lowered", "Draw your brows down a little.", "Lowered", 0.37],
  wide: ["your eyes widened", "Open your eyes a little wider.", "Wider", 0.23],
  narrow: ["your eyes narrowed", "Try a gentle squint.", "Narrower", 0.36],
  side: ["your gaze shifted sideways", "Glance to one side for a beat.", "Side shift", 0.54],
  up: ["your gaze shifted up", "Glance up for a beat.", "Up shift", 0.42],
  down: ["your gaze shifted down", "Glance down for a beat.", "Down shift", 0.46],
  open: ["your jaw opened", "Let your jaw drop a little.", "Jaw open", 0.42],
  smile: ["your lip corners lifted", "Lift the corners of your mouth.", "Corners up", 0.48],
  dip: ["your lip corners dipped", "Let your lip corners dip a little.", "Corners down", 0.22],
  press: ["your lips pressed together", "Gently press your lips together.", "Lips pressed", 0.26],
  round: ["your lips rounded", "Round your lips as if to say “oh.”", "Rounded", 0.44],
  lip: ["your upper lip lifted", "Lift your upper lip slightly.", "Upper lip up", 0.34]
};
var regions = [
  ["eyes", "Eyes", ["wide", "narrow"], "wider or narrower"],
  ["gaze", "Gaze", ["side", "up", "down"], "shifted"],
  ["brows", "Brows", ["lift", "inner", "lower"], "raised or lowered"],
  ["mouth", "Mouth", ["smile", "dip", "press", "round", "lip", "open"], "changed"]
];
if (zh) {
  localizeCoach(exercises, cues, regions);
  localizeShell();
}
var prompts = exercises.map(({ id, name, scene, line, direction }) => Object.freeze({ id, name, scene, line, direction }));
var eyes = /* @__PURE__ */ new Set(["wide", "narrow", "side", "up", "down"]);
var categoryPairs = [
  "eyeBlink",
  "eyeWide",
  "eyeSquint",
  "eyeLookIn",
  "eyeLookOut",
  "eyeLookUp",
  "eyeLookDown",
  "browOuterUp",
  "browDown",
  "mouthSmile",
  "mouthFrown",
  "mouthPress",
  "mouthUpperUp"
];
var required = [
  "browInnerUp",
  "jawOpen",
  "mouthPucker",
  "mouthFunnel",
  ...categoryPairs.flatMap((key) => [key + "Left", key + "Right"])
];
var clamp = (x) => Math.max(0, Math.min(x, 1));
var capitalize = (s) => s[0].toUpperCase() + s.slice(1);
var blank = () => Object.fromEntries(Object.keys(cues).map((key) => [key, 0]));
var secondsText = (seconds) => seconds > 0 && seconds < 0.05 ? t("<0.1 s", "<0.1 秒") : Math.round(seconds * 10) / 10 + t(" s", " 秒");
function read(result) {
  const categories = result?.faceBlendshapes?.[0]?.categories;
  if (!Array.isArray(categories) || result.faceBlendshapes.length !== 1 || result.faceLandmarks?.length === 0 || result.faceLandmarks?.length > 1) return null;
  const b = /* @__PURE__ */ Object.create(null);
  for (const c of categories) {
    if (Number.isFinite(c?.score) && c.score >= 0 && c.score <= 1) b[c.categoryName] = c.score;
  }
  if (!required.every((key) => key in b)) return null;
  const mean = (key) => (b[key + "Left"] + b[key + "Right"]) / 2;
  return {
    blink: mean("eyeBlink"),
    x: (b.eyeLookInLeft - b.eyeLookOutLeft + b.eyeLookOutRight - b.eyeLookInRight) / 2,
    y: mean("eyeLookUp") - mean("eyeLookDown"),
    wide: mean("eyeWide"),
    narrow: mean("eyeSquint"),
    inner: b.browInnerUp,
    left: b.browOuterUpLeft,
    right: b.browOuterUpRight,
    lower: mean("browDown"),
    open: b.jawOpen,
    smile: mean("mouthSmile"),
    dip: mean("mouthFrown"),
    press: mean("mouthPress"),
    round: Math.max(b.mouthPucker, b.mouthFunnel),
    lip: mean("mouthUpperUp")
  };
}
function median(values) {
  values.sort((a, b) => a - b);
  const i = Math.floor(values.length / 2);
  return values.length % 2 ? values[i] : (values[i - 1] + values[i]) / 2;
}
function baseline(samples) {
  const neutral = {}, noise = {};
  for (const key in samples[0]) {
    const values = samples.map((sample2) => sample2[key]);
    neutral[key] = median(values);
    const mad = median(values.map((value) => Math.abs(value - neutral[key])));
    noise[key] = Math.min(0.09, Math.max(0.018, 3 * mad));
  }
  return { neutral, noise };
}
function movements(sample2, { neutral, noise }) {
  const delta = {};
  for (const key in sample2) {
    const change = sample2[key] - neutral[key];
    delta[key] = Math.sign(change) * Math.max(0, Math.abs(change) - noise[key]);
  }
  const values = {
    ...delta,
    lift: Math.max(delta.left, delta.right, delta.inner * 0.8),
    side: Math.abs(delta.x),
    up: delta.y,
    down: -delta.y
  };
  const levels = blank();
  for (const key in levels) levels[key] = clamp(values[key] / cues[key][3]);
  return levels;
}
function quiet() {
  return {
    valid: false,
    meters: Object.fromEntries(regions.map(([id]) => [id, { value: 0, label: "—" }])),
    feedback: t("Face the camera to continue.", "请面向镜头，继续练习。")
  };
}
function guidedFeedback(prompt, seen) {
  const [a, b] = prompt.targets;
  if (seen.has(a) && seen.has(b)) return t("Both cues showed. ", "两个动作都做出来了。") + prompt.repeat;
  if (seen.has(a)) return capitalize(cues[a][0]) + t(". ", "。") + cues[b][1];
  if (seen.has(b)) return capitalize(cues[b][0]) + t(". ", "。") + cues[a][1];
  return t("Let each change last a beat. Relax before you repeat the line.", "让每个动作保持一拍。放松面部，再说一遍。");
}
function freeFeedback(seen) {
  if (seen.has("lift") || seen.has("lower") || seen.has("inner")) {
    const motion = seen.has("lift") || seen.has("inner")
      ? seen.has("lower") ? t("rose and lowered", "扬起又压低了") : t("rose", "扬了起来")
      : t("lowered", "压低了");
    return [t("Your brows " + motion + ".", "眉毛" + motion + "。"), t("Try saving that change for one key word.", "试试只在一个关键词上做这个动作。")];
  }
  if (seen.has("wide") || seen.has("narrow")) {
    return [t("Your eye shape changed.", "眼睛张开的幅度有变化。"), t("Try that again just before a turning point.", "试着在故事转折前再做一次。")];
  }
  if (seen.has("side") || seen.has("down") || seen.has("up")) {
    return [t("Your gaze shifted.", "目光移动了。"), t("Bring it back toward the lens for your main point.", "说到重点时，再看回镜头。")];
  }
  if (seen.has("smile")) return [t("Your lip corners lifted.", "嘴角扬了起来。"), t("Let the smile arrive before you speak.", "试试先笑，再开口。")];
  if (seen.size) return [t("Your mouth moved.", "嘴形有变化。"), t("Add a small brow lift as you ask a question.", "提问时试着轻轻扬一下眉。")];
  return [t("Few sustained changes showed.", "持续的动作还不太明显。"), t("Try raising your brows on one word, then let them settle.", "选一个词，先扬眉，再放松。")];
}
function summaryFor(prompt, seen) {
  const hits = prompt.targets.filter((key) => seen.has(key));
  if (zh) return "练习“" + prompt.name + "”时，" + (hits.length
    ? hits.map((key) => cues[key][0]).join("，") + "。"
    : "两个目标动作都不太明显。");
  if (!hits.length) return "Neither cue came through clearly in the “" + prompt.name + "” exercise.";
  return "In the “" + prompt.name + "” exercise, " + hits.map((key) => cues[key][0]).join(" and ") + ".";
}
function createCoach() {
  const samples = [];
  let reference;
  let seconds = 0;
  const active = { eyes: 0, gaze: 0, brows: 0, mouth: 0 };
  const sampled = { eyes: 0, gaze: 0, brows: 0, mouth: 0 };
  let filtered, dwell, consecutive, eyeHold, streaks;
  let current, segment, latestGuided;
  const promptsTried = /* @__PURE__ */ new Set();
  const freeSeen = /* @__PURE__ */ new Set();
  let freeSeconds = 0;
  const ready = () => !!reference || samples.length >= 6;
  function calibrate(result) {
    if (reference) return false;
    const sample2 = read(result);
    if (!sample2) return false;
    if (samples.length === 96) samples.shift();
    samples.push(sample2);
    return true;
  }
  function interrupt() {
    filtered = blank();
    dwell = blank();
    consecutive = blank();
    eyeHold = 0;
    streaks = Object.fromEntries(regions.map(([id]) => [id, { time: 0, frames: 0, counted: false }]));
  }
  function observe(result, dt, promptId) {
    const sample2 = read(result);
    if (!ready() || !sample2 || !Number.isFinite(dt) || dt < 0 || dt > 1) {
      interrupt();
      return quiet();
    }
    if (!reference) {
      reference = baseline(samples);
      samples.length = 0;
    }
    const prompt = exercises.find((p) => p.id === promptId) || null;
    if (prompt !== current) {
      current = prompt;
      interrupt();
      segment = {
        prompt,
        seconds: 0,
        seen: /* @__PURE__ */ new Set(),
        window: /* @__PURE__ */ new Set(),
        next: 2.5,
        complete: null,
        relaxed: 0,
        hint: t("Tell a short story. Pause just before the turning point.", "讲个小故事，在转折前停一下。")
      };
    }
    const raw = movements(sample2, reference);
    const alpha = 1 - Math.exp(-dt / 0.12);
    const blinking = sample2.blink >= Math.min(0.93, Math.max(0.54, reference.neutral.blink + 0.3));
    eyeHold = blinking ? 0.13 : Math.max(0, eyeHold - dt);
    seconds += dt;
    segment.seconds += dt;
    if (prompt && segment.seconds >= 0.5) {
      promptsTried.add(prompt.id);
      latestGuided = segment;
    } else if (!prompt) freeSeconds += dt;
    for (const key in raw) {
      if (eyeHold > 0 && eyes.has(key)) {
        filtered[key] = dwell[key] = consecutive[key] = 0;
        continue;
      }
      filtered[key] += (raw[key] - filtered[key]) * alpha;
      if (raw[key] >= 0.24 && filtered[key] >= 0.2) {
        dwell[key] += dt;
        consecutive[key]++;
      } else {
        dwell[key] = consecutive[key] = 0;
      }
      if (consecutive[key] >= 2 && dwell[key] >= 0.15) {
        segment.seen.add(key);
        segment.window.add(key);
        if (!prompt) freeSeen.add(key);
      }
    }
    const meters2 = {};
    for (const [id, , members] of regions) {
      const strongest = members.reduce((a, b) => filtered[a] >= filtered[b] ? a : b);
      const value = filtered[strongest];
      const hidden = eyeHold > 0 && (id === "eyes" || id === "gaze");
      const label = hidden ? id === "eyes" && blinking ? t("Lids down", "闭眼") : "—" : value >= 0.2 ? cues[strongest][2] : t("Near neutral", "接近自然");
      meters2[id] = { value, label };
      if (!hidden) sampled[id] += dt;
      const streak = streaks[id];
      if (hidden || value < 0.2 || !members.some((key) => raw[key] >= 0.24)) {
        streak.time = streak.frames = 0;
        streak.counted = false;
      } else {
        streak.time += dt;
        streak.frames++;
        if (streak.frames >= 2 && streak.time >= 0.15) {
          active[id] += streak.counted ? dt : streak.time;
          streak.counted = true;
        }
      }
    }
    if (prompt) {
      if (prompt.targets.every((key) => segment.window.has(key))) {
        if (segment.complete === null) segment.complete = segment.seconds;
        const relaxed = !eyeHold && prompt.targets.every((key) => filtered[key] < 0.15);
        segment.relaxed = relaxed ? segment.relaxed + dt : 0;
        if (segment.relaxed > 0.5 && segment.seconds - segment.complete > 5) {
          segment.window.clear();
          segment.complete = null;
          segment.relaxed = 0;
        }
      }
      segment.hint = guidedFeedback(prompt, segment.window);
    } else if (segment.seconds >= segment.next) {
      segment.hint = freeFeedback(segment.window).join(t(" ", ""));
      segment.window.clear();
      segment.next = segment.seconds + 5;
    }
    return { valid: true, meters: meters2, feedback: segment.hint };
  }
  function report() {
    if (seconds < 3 - 1e-6) {
      return {
        seconds,
        metrics: [],
        summary: t("Too little tracked time for a comparison.", "有效时间太短，暂时无法比较。"),
        tip: t("Keep your face in view for at least three seconds after the neutral check.", "完成自然表情校准后，请保持面部入镜至少 3 秒。")
      };
    }
    const metrics = regions.map(([id, label, , description]) => ({
      label,
      text: sampled[id] ? t(secondsText(active[id]) + " " + description, description + " " + secondsText(active[id])) : t("No clear view", "未看清"),
      value: clamp(active[id] / seconds)
    }));
    let summary, tip;
    if (latestGuided && (current || freeSeconds < 2)) {
      const { prompt, seen } = latestGuided;
      const missing = prompt.targets.find((key) => !seen.has(key));
      summary = (promptsTried.size > 1 ? t(promptsTried.size + " prompts tried. ", "共试了 " + promptsTried.size + " 句台词。") : "") + summaryFor(prompt, seen);
      tip = missing ? t("Try “" + prompt.line + "” again. ", "再说一遍“" + prompt.line + "”") + cues[missing][1] : prompt.repeat;
    } else if (freeSeconds >= 2) {
      const [observation, advice2] = freeFeedback(freeSeen);
      summary = observation;
      tip = advice2;
    } else {
      summary = t("Each prompt was only on screen briefly.", "每句台词练习的时间都很短。");
      tip = t("Stay with one prompt long enough to try its two cues.", "下次先练一句台词，试完两个动作再换。");
    }
    return { seconds, metrics, summary, tip };
  }
  return { calibrate, ready, observe, interrupt, report };
}

// emotions.js
var faces = {
  happy: ["M13 25c3 9 15 9 18 0", "M15 17v3m14-3v3"],
  sad: ["M14 32q8-11 16 0", "M15 18v3m14-3v3", "M11 15q5 0 7-4m8 0q2 4 7 4"],
  angry: ["M14 31q8-7 16 0", "M15 19v2m14-2v2", "M10 12l8 4m8 0 8-4"],
  frustrated: ["M15 28q4-4 7 0t7 0", "M12 17l6 2-6 2m20-4-6 2 6 2", "M11 11l7 3m8 0 7-3"],
  jealous: ["M15 29l14-2", "M13 18v2m14-2v2", "M9 14l9 2m7-2q5-4 9 0"],
  surprised: ["M18 29a4 5 0 1 0 8 0 4 5 0 1 0-8 0", "M15 16v2m14-2v2", "M11 12q3-4 7-2m8 0q4-2 7 2"],
  curious: ["M18 29q7 2 11-3", "M16 18v3m14-4v3", "M10 15h8m7-2q3-5 8-2"],
  proud: ["M15 27q6 5 15-1", "M11 17q3 5 7 0m8 0q4 5 7 0"],
  nervous: ["M14 28q2-4 4 0t4 0 4 0 4 0", "M15 18v2m14-2v2", "M12 15l6-3m8 0 6 3"],
  disgusted: ["M14 30l4-4q4-3 7 0l5 2", "M11 18h7m8 0h7", "M11 12l7 3m8 0 7-3"],
  skeptical: ["M16 28h12", "M15 19v1m14-3v3", "M10 15l8 1m7-3q4-5 9-2"],
  amazed: ["M19 29a3 4 0 1 0 6 0 3 4 0 1 0-6 0", "M15 16v3m14-3v3", "M11 12q4-4 7 0m8 0q3-4 7 0"],
  worried: ["M16 30q6-8 12 0", "M15 19v2m14-2v2", "M11 15l7-3m8 0 7 3"],
  excited: ["M13 24h18q-1 9-9 9t-9-9", "M11 18q3-6 7 0m8 0q4-6 7 0"]
};
function face(id) {
  const [mouth, eyes2, brows = ""] = faces[id] || faces.happy;
  return `<svg viewBox="0 0 44 44" stroke="#141411" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="2.35"><circle cx="22" cy="22" r="20.5" fill="#ffea00"/><path d="${mouth} ${brows}"/><path stroke-width="3.4" d="${eyes2}"/></svg>`;
}

// app.js
var $ = (id) => document.getElementById(id);
const compactHelp = document.createElement("span");
compactHelp.className = "compactHelp";
compactHelp.textContent = t("Guide", "练习说明");
$("help").append(compactHelp);
$("help").setAttribute("aria-label", t("Guide · How it works", "练习说明"));
var feed = $("feed");
var stage = $("stage");
var duration = $("duration");
var selector = $("expression");
var names = ["eyes", "gaze", "brows", "mouth"];
var statusText = { idle: t("Camera off", "摄像头已关闭"), opening: t("Starting", "正在开启"), loading: t("Camera on", "摄像头已开启"), baseline: t("Neutral pose", "校准自然表情"), active: t("Live", "练习中"), paused: t("Paused", "已暂停"), resuming: t("Resuming camera", "正在恢复摄像头"), error: t("Camera off", "摄像头已关闭") };
var phase = "idle";
var session = null;
var free = false;
var cueOn = true;
var meshOn = true;
let completedTake = null;
const intro = document.querySelector(".intro-copy");
const defaultIntro = intro.textContent;
const ownText = () => $("ownLine").value.trim();
// Compare the same draft without retaining the speaker's text in a report.
let ownVersion = 0;
const contextKey = () => free ? "free:" + ownVersion : prompts[index].id;
const syncBusy = () => window.stmBusy?.(!!session || !!ownText());
function updateOwnLine() {
  ownVersion++;
  show("clearOwn", !!$("ownLine").value);
  syncBusy();
}
$("ownLine").addEventListener("input", updateOwnLine);
control("clearOwn", () => {
  $("ownLine").value = "";
  updateOwnLine();
  focus("ownLine");
});
$("ownLine").placeholder = t("Add a line or speak freely","输入一句话，或自由发挥");
var index = 0;
var show = (id, visible) => $(id).hidden = !visible;
function words(id, value) {
  if ($(id).textContent !== value) $(id).textContent = value;
}
function control(id, fn) {
  $(id).addEventListener("click", fn);
}
function focus(id) {
  $(id).focus({ preventScroll: true });
}
function stamp(seconds) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)].map((n) => String(n).padStart(2, "0")).join(":");
}
function updateClock() {
  const { limit, elapsed } = session;
  words("clock", stamp(limit ? Math.ceil(Math.max(0, limit - elapsed)) : Math.floor(elapsed)));
  words("clockLabel", limit ? t("Time left", "剩余时间") : t("Elapsed", "已用时"));
}
function hint(message = "") {
  words("hint", message);
  show("hint", !!message);
}
function meters(values) {
  for (const name of names) {
    const m = values?.[name];
    $(name + "Bar").style.transform = "scaleX(" + (m?.value ?? 0) + ")";
    words(name + "Label", m?.label ?? "—");
  }
}
function advice(message = "") {
  const enabled = phase === "active" && (!free || cueOn);
  show("feedback", enabled);
  words("advice", enabled ? message || t("Try your line once, then try it with one small change.", "先说一遍，再试着加一个小动作。") : "");
}
function exercise() {
  const p = prompts[index];
  $("guided").setAttribute("aria-pressed", !free);
  $("free").setAttribute("aria-pressed", free);
  show("exercise", !free);
  show("speechExercise", free);
  $("expressionFace").innerHTML = face(p.id);
  words("expressionName", p.name);
  selector.selectedIndex = index;
  words("position", index + 1 + " / " + prompts.length);
  // Avoid selecting or exposing any prompt line in the setup screen.
  const reveal = !!session && phase === "active";
  if (session && contextKey() !== session.keyAtStart) session.mixed = true;
  show("guidedCopy", reveal && !free);
  words("scene", reveal && !free ? p.scene : "");
  words("line", reveal && !free ? "“" + p.line + "”" : "");
  const nextCue = session?.previous && !session.mixed ? session.previous.tip : null;
  words("direction", reveal && !free ? nextCue || p.direction : "");
  show("ownField", !session && free);
  show("spokenLine", reveal && free);
  words("spokenLine", reveal && free ? ownText() || t("Say a line from your next talk.","说一句下次演讲会用到的话。") : "");
  show("cues", free);
  advice(free ? t("Speak in your own words. Try one change on a key word.", "用自己的话讲一讲，试着在一个关键词上改变表情。") : t("Let each change last a beat. Relax before you repeat the line.", "让每个动作保持一拍。放松面部，再说一遍。"));
}
for (const p of prompts) selector.add(new Option(p.name, p.id));
selector.addEventListener("change", () => {
  index = selector.selectedIndex;
  exercise();
});
control("prev", () => {
  index = (index + prompts.length - 1) % prompts.length;
  exercise();
});
control("next", () => {
  index = (index + 1) % prompts.length;
  exercise();
});
control("guided", () => {
  free = false;
  exercise();
});
control("free", () => {
  free = true;
  exercise();
});
control("cues", () => {
  cueOn = !cueOn;
  $("cues").setAttribute("aria-checked", cueOn);
  advice(t("Keep speaking. Watch what changes on your next key word.", "继续说，留意下一个关键词上的表情变化。"));
});
control("mesh", () => {
  meshOn = !meshOn;
  $("mesh").setAttribute("aria-checked", meshOn);
  if (!meshOn) session?.overlay?.clear();
});
duration.addEventListener("change", () => words("durationText", duration.selectedOptions[0].text));
function setPhase(next, title = "", copy = "") {
  phase = next;
  if (intro.textContent !== defaultIntro) intro.textContent = defaultIntro;
  document.body.dataset.phase = phase;
  const running = !!session;
  document.body.classList.toggle("running", running);
  syncBusy();
  const setup = ["opening", "baseline", "loading"].includes(phase);
  const paused = phase === "paused";
  show("art", phase === "idle");
  show("feed", ["active", "loading", "baseline", "resuming"].includes(phase));
  show("screenNote", ["error", "opening", "paused"].includes(phase));
  show("failure", phase === "error");
  show("spinner", phase === "opening");
  show("pauseIcon", paused);
  words("screenTitle", title);
  words("screenText", copy);
  words("cameraStatus", statusText[next]);
  show("start", !running);
  show("manual", !running);
  show("mesh", running && ["active","baseline","loading"].includes(phase));
  $("start").querySelector("span").textContent = phase === "error" ? t("Retry camera", "重新开启摄像头") : t("Start camera", "开启摄像头");
  show("cancel", setup);
  show("pause", phase === "active");
  show("resume", paused);
  show("stop", phase === "active" || paused || phase === "resuming");
  show("timerPanel", !running);
  show("clockPanel", running);
  duration.disabled = running;
  show("signals", phase === "active" || paused);
  show("calibration", phase === "baseline");
  if (phase === "baseline") $("calibration").firstElementChild.style.transform = "scaleX(0)";
  advice();
  hint();
  meters();
  if (running) updateClock();
  exercise();
}
function closeTracks(stream) {
  for (const t of stream?.getTracks() ?? []) t.stop();
}
function stopFrames(s) {
  if (s.frameId != null) {
    if (s.videoCallback) feed.cancelVideoFrameCallback(s.frameId);
    else cancelAnimationFrame(s.frameId);
  }
  s.frameId = null;
  clearInterval(s.watchdog);
}
function release() {
  const s = session;
  if (!s) return;
  session = null;
  stopFrames(s);
  clearTimeout(s.deadline);
  clearTimeout(s.signalTimer);
  s.controller.abort();
  closeTracks(s.stream);
  feed.pause();
  feed.srcObject = null;
  stage.classList.remove("portrait");
  try {
    s.tracker?.close();
  } catch {
  }
  try {
    s.overlay?.dispose();
  } catch {
  }
  s.coach = s.stream = s.tracker = s.overlay = null;
  const old = $("overlay");
  const next = old.cloneNode(false);
  next.hidden = true;
  old.replaceWith(next);
}
function cancel() {
  release();
  setPhase("idle");
  focus("start");
}
function fail(title, detail) {
  release();
  setPhase("error", title, detail);
  focus("start");
}
function cameraError(error) {
  const reasons = {
    NotAllowedError: [t("Camera permission blocked", "没有摄像头权限"), t("Allow camera access in the site settings, then retry. If this is an in-app browser, open the page in Safari or Chrome.", "请在网站设置中允许使用摄像头，再重试。若在应用内打开，请改用 Safari 或 Chrome。")],
    SecurityError: [t("Camera restricted", "摄像头访问受限"), t("Open this page in a browser that allows camera access. Check your device’s privacy settings, then retry.", "请换用允许访问摄像头的浏览器，检查设备的隐私设置后重试。")],
    NotFoundError: [t("No camera found", "没有找到摄像头"), t("Connect or enable a camera, then retry. You can also open this page on a phone.", "请连接或启用摄像头后重试，也可以用手机打开本页。")],
    NotReadableError: [t("Camera unavailable", "摄像头不可用"), t("Close other apps using the camera, check your device’s camera settings, then retry.", "请关闭正在使用摄像头的其他应用，检查设备的摄像头设置后重试。")],
    OverconstrainedError: [t("Camera settings unavailable", "摄像头不支持当前设置"), t("Try another camera or open this page on a phone.", "请换一个摄像头，或用手机打开本页。")],
    AbortError: [t("Camera interrupted", "摄像头连接中断"), t("Check that your camera is connected and free, then retry.", "请确认摄像头已连接，且没有其他应用在使用，再重试。")]
  };
  fail(...reasons[error?.name] || [t("Camera could not start", "无法开启摄像头"), t("Check your camera settings and close other video apps, then retry.", "请检查摄像头设置，关闭其他视频应用后重试。")]);
}
function trackerError() {
  fail(t("Face tracking unavailable", "无法跟踪面部动作"), t("Check your connection and retry. Use an up-to-date browser with WebGL and hardware acceleration enabled.", "请检查网络后重试。使用最新版浏览器，并开启 WebGL 和硬件加速。"));
}
function deadline(s, ms, fn) {
  clearTimeout(s.deadline);
  s.deadline = setTimeout(() => {
    if (session === s) fn();
  }, ms);
}
function useSession(s) {
  return session === s && !s.controller.signal.aborted;
}
function checkCameraSignal(s) {
  clearTimeout(s.signalTimer);
  const track = s.stream?.getVideoTracks()[0];
  if (!useSession(s) || !track?.muted || !track.enabled) return;
  // A mobile camera can briefly lose its route. Do not score frozen frames or
  // leave an enabled camera behind an indefinite search for a face.
  s.lastGood = null;
  if (phase === "active" || phase === "baseline") {
    lose(s, t("Waiting for the camera signal…", "正在等待摄像头信号…"));
    words("cameraStatus", t("Camera interrupted", "摄像头连接中断"));
  }
  s.signalTimer = setTimeout(() => {
    if (useSession(s) && track.enabled && track.muted) cameraError({ name: "AbortError" });
  }, 2000);
}
async function start(previous = null) {
  if (session || document.hidden) return;
  if (!window.isSecureContext) return fail(t("Secure connection needed", "需要安全连接"), t("Open this page over HTTPS, then retry. Camera access is blocked on insecure pages.", "非安全页面无法使用摄像头。请用 HTTPS 打开本页后重试。"));
  if (!navigator.mediaDevices?.getUserMedia) return fail(t("Camera access unavailable", "无法访问摄像头"), t("Open this page in an up-to-date browser such as Safari or Chrome. Check camera access in your device settings.", "请用最新版 Safari 或 Chrome 打开本页，并在设备设置中检查摄像头权限。"));
  const s = session = {
    coach: createCoach(),
    keyAtStart: contextKey(),
    previous,
    mixed: false,
    controller: new AbortController(),
    elapsed: 0,
    limit: Number(duration.value),
    lastGood: null,
    neutralTime: 0,
    lastVideoTime: -1,
    lastTick: -Infinity,
    missing: false
  };
  setPhase("opening", t("Allow camera access", "请允许使用摄像头"), t("Choose Allow in the browser prompt. Your microphone stays off.", "在浏览器提示框中选择“允许”。麦克风会保持关闭。"));
  focus("cancel");
  if (matchMedia("(max-width:850px)").matches) window.scrollTo(0, 0);
  deadline(s, 45e3, () => fail(t("Waiting for permission", "等待授权"), t("Check your browser’s camera permission, then retry.", "请检查浏览器的摄像头权限后重试。")));
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "user" }, width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } }
    });
    if (!useSession(s)) {
      closeTracks(stream);
      return;
    }
    s.stream = stream;
    const track = stream.getVideoTracks()[0];
    if (!track || track.readyState === "ended") return cameraError({ name: "NotFoundError" });
    const ended = () => {
      if (useSession(s)) fail(t("Camera disconnected", "摄像头已断开"), t("Reconnect the camera or close other video apps, then retry.", "请重新连接摄像头，或关闭其他视频应用后重试。"));
    };
    track.addEventListener("ended", ended, { signal: s.controller.signal });
    stream.addEventListener("inactive", ended, { signal: s.controller.signal });
    deadline(s, 12e3, () => cameraError({ name: "NotReadableError" }));
    feed.muted = true;
    const aspect = () => stage.classList.toggle("portrait", feed.videoHeight > feed.videoWidth);
    feed.addEventListener("resize", aspect, { signal: s.controller.signal });
    feed.srcObject = stream;
    setPhase("loading");
    hint(t("Starting the camera…", "正在启动摄像头…"));
    await feed.play();
    if (!useSession(s)) return;
    const signal = () => checkCameraSignal(s);
    track.addEventListener("mute", signal, { signal: s.controller.signal });
    track.addEventListener("unmute", signal, { signal: s.controller.signal });
    signal();
    aspect();
  } catch (err) {
    if (useSession(s)) cameraError(err);
    return;
  }
  hint(t("Loading the face model… Keep your face in view.", "正在载入面部模型…请保持面部入镜。"));
  deadline(s, 6e4, trackerError);
  try {
    const [vision, graphics] = await Promise.all([import("./vision/index.js"), import("./overlay.js")]);
    if (!useSession(s)) return;
    const tracker = await vision.createTracker({ signal: s.controller.signal });
    if (!useSession(s)) {
      tracker.close();
      return;
    }
    s.tracker = tracker;
    s.graphics = graphics;
    clearTimeout(s.deadline);
    setPhase("baseline");
    hint(t("Look at the lens and relax your face.", "看着镜头，放松面部。"));
    runFrames(s);
  } catch {
    if (useSession(s)) trackerError();
  }
}
function runFrames(s) {
  const camera = s.stream.getVideoTracks()[0];
  s.videoCallback = typeof feed.requestVideoFrameCallback === "function";
  s.lastFrame = performance.now();
  s.watchdog = setInterval(() => {
    if (useSession(s) && performance.now() - s.lastFrame > 6500) cameraError({ name: "NotReadableError" });
  }, 1e3);
  const schedule = () => {
    s.frameId = s.videoCallback ? feed.requestVideoFrameCallback(frame) : requestAnimationFrame(frame);
  };
  function frame() {
    s.frameId = null;
    if (!useSession(s) || phase === "paused") return;
    const now = performance.now();
    if (!camera.muted && feed.readyState >= 2 && feed.videoWidth && feed.currentTime !== s.lastVideoTime && now - s.lastTick >= 48) {
      s.lastVideoTime = feed.currentTime;
      s.lastFrame = now;
      s.lastTick = now;
      try {
        sample(s, s.tracker.detect(feed, now), now);
      } catch {
        if (useSession(s)) trackerError();
        return;
      }
    }
    if (useSession(s) && phase !== "paused") schedule();
  }
  schedule();
}
function faceIssue(points, view) {
  if (!points || points.length < 478) return t("Center your face in the mirror. Try more light.", "把脸移到画面中央，试着增加光线。");
  const { sx, sy } = view;
  const left = (points[234].x - 0.5) * sx + 0.5, right = (points[454].x - 0.5) * sx + 0.5;
  const top = (points[10].y - 0.5) * sy + 0.5, bottom = (points[152].y - 0.5) * sy + 0.5;
  if (right - left < 0.17 || bottom - top < 0.23) return t("Move a little closer to the camera.", "请稍微靠近镜头。");
  if (left < -0.05 || right > 1.05 || top < -0.06 || bottom > 1.06) return t("Move back until your whole face is in view.", "请后退一点，让整张脸都入镜。");
  if (phase === "baseline" && Math.abs((points[1].x - 0.5) * sx) > 0.21) return t("Center your face and look toward the lens.", "请把脸移到画面中央，看向镜头。");
  return "";
}
function lose(s, reason) {
  s.overlay?.clear();
  s.lastGood = null;
  if (!s.missing) {
    s.coach.interrupt();
    if (phase === "active") s.hadGap = true;
    if (phase === "baseline") {
      s.neutralTime = 0;
      s.coach = createCoach();
      $("calibration").firstElementChild.style.transform = "scaleX(0)";
    }
    meters();
    s.missing = true;
  }
  words("cameraStatus", t("Finding face", "正在寻找面部"));
  hint(reason);
  if (phase === "active") advice(t("Tracking and the timer will resume when your face is back in view.", "面部重新入镜后，会继续跟踪和计时。"));
}
function sample(s, result, now) {
  const view = s.graphics.projection(feed, stage);
  const points = result?.faceLandmarks?.[0];
  const issue = faceIssue(points, view);
  if (issue) return lose(s, issue);
  let dt = s.lastGood === null ? 0 : Math.max(0, (now - s.lastGood) / 1e3);
  if (dt > 1) {
    s.coach.interrupt();
    dt = 0;
  }
  s.lastGood = now;
  s.missing = false;
  words("cameraStatus", statusText[phase]);
  if (meshOn) {
    s.overlay ??= s.graphics.createOverlay($("overlay"));
    s.overlay.draw(points, view);
  }
  if (phase === "baseline") {
    if (!s.coach.calibrate(result)) return lose(s, t("Keep your face steady in good light.", "请保持光线充足，脸部尽量不要移动。"));
    s.neutralTime += dt;
    const amount = Math.min(1, s.neutralTime / 2);
    $("calibration").firstElementChild.style.transform = "scaleX(" + amount + ")";
    const count = Math.max(1, Math.ceil(2 - s.neutralTime));
    hint(t("Relax your face · Hold for " + count + " s", "放松面部，再保持 " + count + " 秒"));
    if (amount === 1 && s.coach.ready()) {
      setPhase("active");
      say("start");
      if (document.activeElement === $("cancel") || document.activeElement === document.body) focus("pause");
      hint(free ? t("Start speaking when you’re ready.", "准备好了就开始说吧。") : t("Try the line now.", "现在说一遍台词。"));
    }
    return;
  }
  if (s.limit) dt = Math.min(dt, Math.max(0, s.limit - s.elapsed));
  const reading = s.coach.observe(result, dt, free ? null : prompts[index].id);
  if (!reading.valid) return lose(s, t("Keep your face steady in good light.", "请保持光线充足，脸部尽量不要移动。"));
  s.elapsed += dt;
  if (s.elapsed > 1.65 || s.hadGap) hint();
  meters(reading.meters);
  advice(reading.feedback);
  updateClock();
  if (s.limit && s.elapsed >= s.limit - 1e-6) finish(t("Time’s up", "时间到"));
}
function pause() {
  if (phase !== "active") return;
  const s = session;
  stopFrames(s);
  s.lastGood = null;
  s.coach.interrupt();
  s.overlay?.clear();
  feed.pause();
  for (const track of s.stream.getVideoTracks()) track.enabled = false;
  setPhase("paused", t("Practice paused", "练习已暂停"), t("The timer and tracking are paused. The camera stays connected until you stop.", "已暂停计时和跟踪。结束练习后才会断开摄像头。"));
  focus("resume");
}
async function resume() {
  if (phase !== "paused" || document.hidden) return;
  const s = session;
  // Playback may stall after a system interruption. Keep Stop reachable and
  // give up the stream if the camera cannot deliver another frame.
  setPhase("resuming");
  focus("stop");
  deadline(s, 12e3, () => cameraError({ name: "NotReadableError" }));
  try {
    for (const track of s.stream.getVideoTracks()) track.enabled = true;
    checkCameraSignal(s);
    await feed.play();
    if (!useSession(s)) return;
    clearTimeout(s.deadline);
    setPhase("active");
    runFrames(s);
    focus("pause");
  } catch (err) {
    if (useSession(s)) cameraError(err);
  }
}
function finish(reason = t("Camera off", "摄像头已关闭")) {
  if (!session) return;
  const data = session.coach.report();
  // Compare one exercise only. Keep descriptions in memory until the
  // report closes, without recording frames or persisting model output.
  const key = session.keyAtStart;
  const comparable = !session.mixed && key === contextKey() && data.metrics.length > 0;
  const prior = comparable && session.previous?.key === key ? session.previous : null;
  release();
  setPhase("idle");
  words("summary", data.summary);
  words("tip", data.tip);
  const tenths = Math.round(data.seconds * 10);
  const elapsed = stamp(tenths / 10) + (tenths % 10 ? "." + tenths % 10 : "");
  completedTake = comparable ? {key,elapsed,summary:data.summary,tip:data.tip} : null;
  show("firstTake",!!prior);
  words("priorTime",prior ? t("Previous take · ","上次 · ") + prior.elapsed : "");
  words("priorSummary",prior?.summary || "");
  words("reportTitle",prior ? t("Compare takes","两遍对比") : t("Session report","本次练习报告"));
  words("sessionDetails",prior ? t("This take · ","这次 · ") + elapsed : reason + " · " + t(elapsed + " tracked", "有效时长 " + elapsed));
  $("again").querySelector("span").textContent = !comparable ? t("Try again on camera","重新开摄像头练习") : prior ? t("Another take on camera","开摄像头再练一次") : t("Start second take on camera","开摄像头练第二遍");
  words("chooseAgain",free?t("Change my line","换句话"):t("Choose another expression","换个表情"));
  say("end");
  $("stats").replaceChildren();
  for (const metric of data.metrics) {
    const row = document.createElement("div");
    row.className = "stat";
    const label = document.createElement("b"), text = document.createElement("span");
    label.textContent = metric.label;
    text.textContent = metric.text;
    const track = document.createElement("div"), fill = document.createElement("div");
    track.className = "bar";
    track.append(fill);
    fill.style.transform = "scaleX(" + metric.value + ")";
    row.append(label, text, track);
    $("stats").append(row);
  }
  show("statsNote", data.metrics.length > 0);
  show("meterDetails",data.metrics.length > 0);
  $("meterDetails").open=false;
  $("report").showModal();
}
function clearReport() {
  completedTake=null;
  for (const id of ["sessionDetails", "summary", "tip", "stats", "priorTime", "priorSummary"]) $(id).replaceChildren();
}
control("start", () => start());
control("manual", () => {
  if(session || document.hidden)return;
  if(phase==="error")setPhase("idle");
  intro.textContent = defaultIntro;
  runWithoutCamera({
    t, say, free, ownLine:ownText(), limit:Number(duration.value),
    getPrompt:()=>exercises[index],
    advance:()=>{index=(index+1)%prompts.length;exercise();},
    gesture:(prompt,change)=>cues[prompt.targets[change]][1],
    onClose:()=>{syncBusy();focus("manual")}
  });
});
control("cancel", cancel);
control("pause", pause);
control("resume", resume);
control("stop", () => finish());
control("again", () => {
  const previous=completedTake;
  $("report").close();
  start(previous);
});
control("chooseAgain", () => {
  $("report").dataset.returnTo = free ? "ownLine" : "expression";
  if(!free){
    index=(index+1)%prompts.length;
    exercise();
  }
});
control("help", () => {
  if (phase === "active") pause();
  $("guide").showModal();
});
for (const button of document.querySelectorAll("[data-close]")) button.addEventListener("click", () => button.closest("dialog").close());
$("report").addEventListener("close", () => {
  clearReport();
  if(!session)focus($("report").dataset.returnTo || "start");
  delete $("report").dataset.returnTo;
});
function interrupt() {
  if (session) {
    release();
    setPhase("idle");
    intro.textContent = t("Camera off. Start a fresh take when you’re ready.", "摄像头已关闭。准备好后，请重新开始练习。");
  }
}
function exit() {
  // A restored page may be opened by the next person sharing this device.
  $("ownLine").value = "";
  updateOwnLine();
  interrupt();
  intro.textContent = defaultIntro;
  if ($("report").open) {
    $("report").close();
    clearReport();
  }
}
window.addEventListener("pagehide", exit);
window.addEventListener("stm:pause", interrupt);
window.addEventListener("stm:interrupt", interrupt);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) interrupt();
});
window.addEventListener("pageshow", () => {
  if (!session) {
    exercise();
    words("durationText", duration.selectedOptions[0].text);
  }
});
exercise();
setPhase("idle");
$("start").disabled = false;
$("manual").disabled = false;
