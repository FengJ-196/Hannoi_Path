// The facilitator advances the fictional D9–D8 route.
const stages = [
  ["ahead", "Go straight", "Walk 35 m", "Stop at the ribbed paving by Hồ Tiền.", "Your next turn is left."],
  ["left", "Turn left now", "Then walk 60 m", "Stop where the paving changes.", "Keep Hồ Tiền on your right."],
  ["ahead", "Go straight", "Walk 110 m", "Stop at the end of the handrail by the library.", "Your next turn is left."],
  ["left", "Turn left now", "Then walk 70 m", "Stop at the ribbed paving near D6.", "Your next turn is left."],
  ["left", "Turn left now", "Then walk 55 m", "Stop at the mat on your right.", "Check for the D8 entrance."],
  ["pin", "Check arrival", "D8 · Main entrance", "Do you recognize the entrance on your right?"]
];
const symbols = {
  ahead:"M50 88V14M18 46l32-32 32 32",
  left:"M79 86V52Q79 35 62 35H15M39 11 15 35l24 24",
  pause:"M34 20v60M66 20v60",
  stop:"M33 9H67L91 33V67L67 91H33L9 67V33ZM50 31v21m0 15v1",
  pin:"M50 90S18 58 18 39a32 32 0 0 1 64 0Q82 58 50 90ZM50 29a10 10 0 1 0 .01 0",
  done:"M15 52l23 23 47-50"
};
const states = {
  blocked: ["stop", "Stop here", "Guidance paused", "Blockage reported ahead. Parked motorbikes and barriers on the south path at Hồ Tiền."],
  waiting: ["pause", "Walk paused", "Blockage reported", "The south path may still be blocked. Review the detour when ready."],
  detour: ["", "Detour to D8", "235 m from the corner", "Follow the east shore for 110 m. Turn left at the library for 70 m, then left at D6 for 55 m. Path conditions are unknown."],
  uncertain: ["pause", "Walk paused", "Entrance unclear", "Check for the D8 entrance on your right. Stay paused if you’re unsure."],
  done: ["done", "Walk complete", "D8 · Main entrance", "You confirmed the entrance. Guidance has ended."]
};
const titleNode = el("title");
const phone = document.querySelector(".phone");
const instructions = document.querySelector(".content");
const audioButton = el("audio");
const repeat = el("listen");
const choices = el("choices");
el("top").replaceChildren();
let position = trip.d8Step ?? 0;
let mode = trip.d8Mode || (location.hash === "#blocked" ? "blocked" : "moving");
let alertTimer;

audioButton.onclick = () => {
  clearTimeout(alertTimer);
  preferences.toggleVoice();
  if (preferences.automatic) announce(false);
};

function instruction(brief = false) {
  const parts = [titleNode.textContent, el("cue").textContent];
  // Brief cues retain the stopping point. Replay always includes the full detail.
  parts.push(brief && mode === "moving" ? stages[position][3] : el("detail").textContent);
  return parts.join(". ").replace(/(\d+) m\b/g, "$1 metres");
}
function replay() {
  clearTimeout(alertTimer);
  feedback.play(instruction(), repeat);
}

function announce(fromControl) {
  if (window.hanoiGestures?.enabled) {
    notifyScreen();
    return;
  }
  const text = mode === "blocked" ? "Stop here. Guidance paused. Blockage reported ahead." : instruction(preferences.brief);
  if (preferences.automatic) feedback.play(text);
  else if (mode === "blocked") el("warning").textContent = text;
  else if (fromControl) titleNode.focus();
  else el("status").textContent = text;
}

function option(label, action) {
  const button = document.createElement("button");
  button.textContent = label;
  button.className = choices.childElementCount ? "secondary" : "primary";
  button.onclick = action;
  choices.append(button);
}

function render(next, initial = false) {
  clearTimeout(alertTimer);
  feedback.stop();
  const fromControl = choices.contains(document.activeElement);
  mode = next;
  trip.d8Step = position;
  trip.d8Mode = mode;
  remember();
  el("status").textContent = "";
  el("warning").textContent = "";
  const moving = mode === "moving";
  const arrival = moving && position === stages.length - 1;
  const stage = stages[position];
  const paused = ["pause", "Walk paused", "Last instruction", stage[1] + ". " + stage[2]];
  const [symbol, title, cue, detail, extra] = moving ? stage : mode === "paused" ? paused : states[mode];
  document.body.dataset.state = mode;
  el("symbol").setAttribute("d", symbols[symbol] || "");
  titleNode.textContent = title;
  el("cue").textContent = cue;
  const detailParts = [detail, extra].filter(Boolean).join(" ").split("Hồ Tiền");
  el("detail").textContent = detailParts[0];
  if (detailParts.length > 1) {
    const lake = document.createElement("span");
    lake.lang = "vi";
    lake.textContent = "Hồ Tiền";
    el("detail").append(lake, detailParts[1]);
  }
  choices.replaceChildren();
  el("advance").disabled = !moving || arrival;
  el("block").disabled = !moving || position > 1;
  repeat.querySelector("span").textContent = moving && !arrival ? "Repeat cue" : "Repeat details";
  repeat.hidden = mode === "done";
  repeat.classList.toggle("primary", moving && !arrival);
  if (moving && !arrival) choices.before(repeat);
  else choices.after(repeat);
  if (arrival) {
    option("I recognize the entrance", () => render("done"));
    option("I’m not sure", () => render("uncertain"));
  } else if (moving) {
    option("Pause guidance", () => render("paused"));
    choices.firstChild.className = "secondary";
  } else if (mode === "blocked" || mode === "waiting") {
    option("Review detour", () => render("detour"));
    if (mode === "blocked") option("Stay paused", () => render("waiting"));
  } else if (mode === "detour") {
    option("Use this route", () => {
      position = 2;
      render("moving");
    });
    option("Keep paused", () => render("waiting"));
  } else if (mode === "done") {
    option("New destination", () => location.assign("index.html"));
  } else {
    option(mode === "paused" ? "Resume guidance" : "Check entrance again", () => render("moving"));
  }
  if (initial) return;
  if (mode === "done") feedback.pulse("complete");
  else if (mode === "paused" || mode === "uncertain") feedback.pulse("pause");
  else if (moving && !fromControl) feedback.pulse(symbol === "left" ? "turn" : "select");
  instructions.scrollTop = 0;
  if (!fromControl) titleNode.scrollIntoView({block: "nearest"});
  if (fromControl && preferences.automatic && !window.hanoiGestures?.enabled) {
    // When text fills the screen, start at the new instruction above the actions.
    const nextAction = moving && !arrival ? repeat : choices.firstChild;
    if (phone.scrollHeight > phone.clientHeight) titleNode.focus();
    else nextAction.focus();
  }
  announce(fromControl);
}
function blocked() {
  if (mode !== "moving") return;
  render("blocked", true);
  playBlockedAlert(preferences.vibration);
  instructions.scrollTop = 0;
  titleNode.scrollIntoView({block: "nearest"});
  // Queue native alerts immediately. Leave room for the tone before app speech.
  if (preferences.automatic || window.hanoiGestures?.enabled) {
    alertTimer = setTimeout(() => announce(false), 350);
  } else {
    announce(false);
  }
}
repeat.onclick = replay;
el("block").onclick = blocked;
el("advance").onclick = () => {
  if (position === 1) blocked();
  else {
    position++;
    render("moving");
  }
};
render(mode, true);
window.addEventListener("load", () => {
  if (!window.hanoiGestures?.enabled) announce(false);
});
window.addEventListener("pagehide", () => clearTimeout(alertTimer));
