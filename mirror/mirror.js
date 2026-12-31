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
var prompts = exercises.map(({ id, name, scene, line, direction }) => Object.freeze({ id, name, scene, line, direction }));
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
var secondsText = (seconds) => seconds > 0 && seconds < 0.05 ? "<0.1 s" : Math.round(seconds * 10) / 10 + " s";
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
    feedback: "Face the camera to continue."
  };
}
function guidedFeedback(prompt, seen) {
  const [a, b] = prompt.targets;
  if (seen.has(a) && seen.has(b)) return "Both cues showed. " + prompt.repeat;
  if (seen.has(a)) return capitalize(cues[a][0]) + ". " + cues[b][1];
  if (seen.has(b)) return capitalize(cues[b][0]) + ". " + cues[a][1];
  return "Let each change last a beat. Relax before you repeat the line.";
}
function freeFeedback(seen) {
  if (seen.has("lift") || seen.has("lower") || seen.has("inner")) {
    const motion = seen.has("lift") || seen.has("inner") ? seen.has("lower") ? "rose and lowered" : "rose" : "lowered";
    return ["Your brows " + motion + ".", "Try saving that change for one key word."];
  }
  if (seen.has("wide") || seen.has("narrow")) {
    return ["Your eye shape changed.", "Try that again just before a turning point."];
  }
  if (seen.has("side") || seen.has("down") || seen.has("up")) {
    return ["Your gaze shifted.", "Bring it back toward the lens for your main point."];
  }
  if (seen.has("smile")) return ["Your lip corners lifted.", "Let the smile arrive before you speak."];
  if (seen.size) return ["Your mouth moved.", "Add a small brow lift as you ask a question."];
  return ["Few sustained changes showed.", "Try raising your brows on one word, then let them settle."];
}
function summaryFor(prompt, seen) {
  const hits = prompt.targets.filter((key) => seen.has(key));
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
        hint: "Tell a short story. Pause just before the turning point."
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
      const label = hidden ? id === "eyes" && blinking ? "Lids down" : "—" : value >= 0.2 ? cues[strongest][2] : "Near neutral";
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
      segment.hint = freeFeedback(segment.window).join(" ");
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
        summary: "Too little tracked time for a comparison.",
        tip: "Keep your face in view for at least three seconds after the neutral check."
      };
    }
    const metrics = regions.map(([id, label, , description]) => ({
      label,
      text: sampled[id] ? secondsText(active[id]) + " " + description : "No clear view",
      value: clamp(active[id] / seconds)
    }));
    let summary, tip;
    if (latestGuided && (current || freeSeconds < 2)) {
      const { prompt, seen } = latestGuided;
      const missing = prompt.targets.find((key) => !seen.has(key));
      summary = (promptsTried.size > 1 ? promptsTried.size + " prompts tried. " : "") + summaryFor(prompt, seen);
      tip = missing ? "Try “" + prompt.line + "” again. " + cues[missing][1] : prompt.repeat;
    } else if (freeSeconds >= 2) {
      const [observation, advice2] = freeFeedback(freeSeen);
      summary = observation;
      tip = advice2;
    } else {
      summary = "Each prompt was only on screen briefly.";
      tip = "Stay with one prompt long enough to try its two cues.";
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
var feed = $("feed");
var stage = $("stage");
var duration = $("duration");
var selector = $("expression");
var names = ["eyes", "gaze", "brows", "mouth"];
var statusText = { idle: "Camera off", opening: "Starting", loading: "Camera on", baseline: "Neutral pose", active: "Live", paused: "Paused", error: "Camera off" };
var phase = "idle";
var session = null;
var free = false;
var cueOn = true;
var meshOn = true;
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
  words("clockLabel", limit ? "Time left" : "Elapsed");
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
  words("advice", enabled ? message || "Try your line once, then try it with one small change." : "");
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
  words("scene", p.scene);
  words("line", "“" + p.line + "”");
  words("direction", p.direction);
  advice(free ? "Speak in your own words. Try one change on a key word." : "Let each change last a beat. Relax before you repeat the line.");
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
  advice("Keep speaking. Watch what changes on your next key word.");
});
control("mesh", () => {
  meshOn = !meshOn;
  $("mesh").setAttribute("aria-checked", meshOn);
  $("diagram").src = "./assets/" + (meshOn ? "mesh" : "outline") + ".svg";
  if (!meshOn) session?.overlay?.clear();
});
duration.addEventListener("change", () => words("durationText", duration.selectedOptions[0].text));
function setPhase(next, title = "", copy = "") {
  phase = next;
  document.body.dataset.phase = phase;
  const running = !!session;
  document.body.classList.toggle("running", running);
  const setup = ["opening", "baseline", "loading"].includes(phase);
  const paused = phase === "paused";
  show("art", phase === "idle");
  show("feed", ["active", "loading", "baseline"].includes(phase));
  show("screenNote", ["error", "opening", "paused"].includes(phase));
  show("failure", phase === "error");
  show("spinner", phase === "opening");
  show("pauseIcon", paused);
  words("screenTitle", title);
  words("screenText", copy);
  words("cameraStatus", statusText[next]);
  show("start", !running);
  $("start").querySelector("span").textContent = phase === "error" ? "Retry camera" : "Start camera";
  show("cancel", setup);
  show("pause", phase === "active");
  show("resume", paused);
  show("stop", phase === "active" || paused);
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
    NotAllowedError: ["Camera permission blocked", "Allow camera access in the site settings, then retry. If this is an in-app browser, open the page in Safari or Chrome."],
    SecurityError: ["Camera restricted", "Open this page in a browser that allows camera access. Check your device’s privacy settings, then retry."],
    NotFoundError: ["No camera found", "Connect or enable a camera, then retry. You can also open this page on a phone."],
    NotReadableError: ["Camera unavailable", "Close other apps using the camera, check your device’s camera settings, then retry."],
    OverconstrainedError: ["Camera settings unavailable", "Try another camera or open this page on a phone."],
    AbortError: ["Camera interrupted", "Check that your camera is connected and free, then retry."]
  };
  fail(...reasons[error?.name] || ["Camera could not start", "Check your camera settings and close other video apps, then retry."]);
}
function trackerError() {
  fail("Face tracking unavailable", "Check your connection and retry. Use an up-to-date browser with WebGL and hardware acceleration enabled.");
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
async function start() {
  if (session || document.hidden) return;
  if (!window.isSecureContext) return fail("Secure connection needed", "Open this page over HTTPS, then retry. Camera access is blocked on insecure pages.");
  if (!navigator.mediaDevices?.getUserMedia) return fail("Camera access unavailable", "Open this page in an up-to-date browser such as Safari or Chrome. Check camera access in your device settings.");
  const s = session = {
    coach: createCoach(),
    controller: new AbortController(),
    elapsed: 0,
    limit: Number(duration.value),
    lastGood: null,
    neutralTime: 0,
    lastVideoTime: -1,
    lastTick: -Infinity,
    missing: false
  };
  setPhase("opening", "Allow camera access", "Choose Allow in the browser prompt. Your microphone stays off.");
  focus("cancel");
  if (matchMedia("(max-width:850px)").matches) window.scrollTo(0, 0);
  deadline(s, 45e3, () => fail("Waiting for permission", "Check your browser’s camera permission, then retry."));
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
      if (useSession(s)) fail("Camera disconnected", "Reconnect the camera or close other video apps, then retry.");
    };
    track.addEventListener("ended", ended, { signal: s.controller.signal });
    stream.addEventListener("inactive", ended, { signal: s.controller.signal });
    deadline(s, 12e3, () => cameraError({ name: "NotReadableError" }));
    feed.muted = true;
    const aspect = () => stage.classList.toggle("portrait", feed.videoHeight > feed.videoWidth);
    feed.addEventListener("resize", aspect, { signal: s.controller.signal });
    feed.srcObject = stream;
    await feed.play();
    if (!useSession(s)) return;
    aspect();
  } catch (err) {
    if (useSession(s)) cameraError(err);
    return;
  }
  setPhase("loading");
  hint("Loading the face model… Keep your face in view.");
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
    hint("Look at the lens and relax your face.");
    runFrames(s);
  } catch {
    if (useSession(s)) trackerError();
  }
}
function runFrames(s) {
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
    if (feed.readyState >= 2 && feed.videoWidth && feed.currentTime !== s.lastVideoTime && now - s.lastTick >= 48) {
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
  if (!points || points.length < 478) return "Center your face in the mirror. Try more light.";
  const { sx, sy } = view;
  const left = (points[234].x - 0.5) * sx + 0.5, right = (points[454].x - 0.5) * sx + 0.5;
  const top = (points[10].y - 0.5) * sy + 0.5, bottom = (points[152].y - 0.5) * sy + 0.5;
  if (right - left < 0.17 || bottom - top < 0.23) return "Move a little closer to the camera.";
  if (left < -0.05 || right > 1.05 || top < -0.06 || bottom > 1.06) return "Move back until your whole face is in view.";
  if (phase === "baseline" && Math.abs((points[1].x - 0.5) * sx) > 0.21) return "Center your face and look toward the lens.";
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
  words("cameraStatus", "Finding face");
  hint(reason);
  if (phase === "active") advice("Tracking and the timer will resume when your face is back in view.");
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
    if (!s.coach.calibrate(result)) return lose(s, "Keep your face steady in good light.");
    s.neutralTime += dt;
    const amount = Math.min(1, s.neutralTime / 2);
    $("calibration").firstElementChild.style.transform = "scaleX(" + amount + ")";
    hint("Relax your face · Hold for " + Math.max(1, Math.ceil(2 - s.neutralTime)) + " s");
    if (amount === 1 && s.coach.ready()) {
      setPhase("active");
      if (document.activeElement === $("cancel") || document.activeElement === document.body) focus("pause");
      hint(free ? "Start speaking when you’re ready." : "Try the line now.");
    }
    return;
  }
  if (s.limit) dt = Math.min(dt, Math.max(0, s.limit - s.elapsed));
  const reading = s.coach.observe(result, dt, free ? null : prompts[index].id);
  if (!reading.valid) return lose(s, "Keep your face steady in good light.");
  s.elapsed += dt;
  if (s.elapsed > 1.65 || s.hadGap) hint();
  meters(reading.meters);
  advice(reading.feedback);
  updateClock();
  if (s.limit && s.elapsed >= s.limit - 1e-6) finish("Time’s up");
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
  setPhase("paused", "Practice paused", "The timer and tracking are paused. The camera stays connected until you stop.");
  focus("resume");
}
async function resume() {
  if (phase !== "paused") return;
  const s = session;
  if (s.resuming) return;
  s.resuming = true;
  try {
    for (const track of s.stream.getVideoTracks()) track.enabled = true;
    await feed.play();
    if (!useSession(s)) return;
    s.resuming = false;
    setPhase("active");
    runFrames(s);
    focus("pause");
  } catch (err) {
    if (useSession(s)) cameraError(err);
  }
}
function finish(reason = "Camera off") {
  if (!session) return;
  const data = session.coach.report();
  release();
  setPhase("idle");
  words("summary", data.summary);
  words("tip", data.tip);
  const tenths = Math.round(data.seconds * 10);
  const elapsed = stamp(tenths / 10) + (tenths % 10 ? "." + tenths % 10 : "");
  words("sessionDetails", reason + " · " + elapsed + " tracked");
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
  $("report").showModal();
}
function clearReport() {
  for (const id of ["sessionDetails", "summary", "tip", "stats"]) $(id).replaceChildren();
}
control("start", start);
control("cancel", cancel);
control("pause", pause);
control("resume", resume);
control("stop", () => finish());
control("again", () => $("report").close());
control("help", () => {
  if (phase === "active") pause();
  $("guide").showModal();
});
for (const button of document.querySelectorAll("[data-close]")) button.addEventListener("click", () => button.closest("dialog").close());
$("report").addEventListener("close", () => {
  clearReport();
  focus("start");
});
function exit() {
  if (session) {
    release();
    setPhase("idle");
  }
  if ($("report").open) {
    $("report").close();
    clearReport();
  }
}
window.addEventListener("pagehide", exit);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && session) exit();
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
