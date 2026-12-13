// Use the existing prototype's trip data and hand off to its walking and booking screens.
routes.search = "../v2/index.html";
routes.pickup = "../v2/pickup.html";
routes.walking = "../v2/walking.html";
const paths = {
  car: '<path d="M3 10l2-6h14l2 6M3 10h18v9H3zM6 14h2m8 0h2M5 19v2m14-2v2"/>',
  bike: '<circle cx="5" cy="16" r="3.5"/><circle cx="19" cy="16" r="3.5"/><path d="M5 16l4-7h7m-5 7 5-7m-11 7h6L8 9H4m15 7-4-11h-3"/>',
  "pin": "<path d=\"M20 10c0 5.8-8 12-8 12S4 15.8 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.8\"/>",
  "listen": "<path d=\"M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14\"/>",
  "mic": "<rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/><path d=\"M5 11v1a7 7 0 0 0 14 0v-1M12 19v3\"/>",
  "arrow": "<path d=\"M4 12h16m-7-7 7 7-7 7\"/>",
  "back": "<path d=\"M20 12H4m7-7-7 7 7 7\"/>",
  "search": "<circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"m15 15 6 6\"/>",
  "chevron": "<path d=\"m9 5 7 7-7 7\"/>",
  "cinema": "<rect x=\"2\" y=\"5\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"m2 9 19-3M4 3l1 5m5-6 1 5m5-6 1 5M10 13v5l5-2.5z\"/>",
  "school": "<path d=\"m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v8\"/>",
  "warn": "<path d=\"M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 10v4m0 3v.1\"/>",
  "unknown": "<circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M9 9a3 3 0 1 1 5 2.2q-2 1.2-2 2.6m0 3v.1\"/>",
  "walk": "<circle cx=\"14\" cy=\"4\" r=\"1.6\"/><path d=\"m5 13 2-4 5-1 4 4 4 1m-8-5-2 6 5 3 2 5M10 14l-2 5-4 2\"/>"
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}
for (const slot of document.querySelectorAll("[data-icon]")) slot.outerHTML = icon(slot.dataset.icon);
const title = el("title");
const listen = el("listen");
function readScreen() {
  const parts = [...document.querySelectorAll("main h1, main h2, .wf, #places button, #gates button, .modes button")]
    .filter(n => n.getClientRects().length && n.textContent.trim())
    .map(n => {
      const selected = n.getAttribute("aria-checked") === "true";
      return n.innerText.replace(/(\d+) m\b/g, "$1 metres") + (selected ? ". Selected" : "");
    });
  if (current === "search" && !el("entry").hidden) parts.splice(2, 0, "Use voice search or type a place and search");
  if (current === "pickup") {
    parts.push(el("call-request").checked ? "Call requested on arrival" : "You can request a call on arrival");
  }
  feedback.play(parts.join(". "), listen);
}
listen.onclick = readScreen;
function resetFocus() {
  title.focus();
  if (window.hanoiGestures?.enabled && !title.classList.contains("gesture-focus")) notifyScreen();
}
if (current === "search") setupSearch();
else setupGates();

function setupSearch() {
  const field = el("query"), voice = el("voice"), results = el("places");
  const fold = text => normalize(text).replace(/đ/g, "d");
  const names = place => [place.name, place.address, ...(place.aliases || [])];
  let timer;
  function list(options, heading) {
    results.replaceChildren();
    el("list-title").textContent = heading;
    el("list-title").hidden = !options.length;
    for (const place of options) {
      const row = document.createElement("button");
      row.className = "place";
      const glyph = place.demoWalk ? "school" : place === places[0] ? "cinema" : "pin";
      row.innerHTML = '<span class="glyph">'+icon(glyph)+'</span><span><b></b><small></small></span>'+icon("chevron");
      row.querySelector("b").textContent = place.name;
      row.querySelector("small").textContent = place.address;
      if (place === places[0]) row.querySelector("b").lang = "vi";
      if (place === places[0] || place.demoWalk) row.querySelector("small").lang = "vi";
      row.querySelector("b").after(" ");
      row.onclick = () => choose(place);
      results.append(row);
    }
  }
  const quick = () => list([places.find(p => p.demoWalk), places[0]], "Quick picks");
  function stop() {
    clearTimeout(timer);
    timer = null;
    voice.querySelector("span").textContent = "Voice search";
  }
  function message(text) {
    el("message").textContent = text;
    if (text && window.hanoiGestures?.enabled) window.hanoiGestures.announce(text);
  }
  function choose(place) {
    feedback.stop();
    feedback.pulse("select");
    stop();
    trip.place = place;
    field.value = trip.query = place.name;
    remember();
    title.textContent = "Go here?";
    const name = document.createElement("strong");
    name.textContent = place.name;
    const address = document.createElement("span");
    address.textContent = place.address;
    if (place === places[0] || place.demoWalk) address.lang = "vi";
    if (place === places[0]) name.lang = "vi";
    el("selected").replaceChildren(name, " ", address, " · " + place.entrance);
    document.querySelector(".skyline").hidden = true;
    document.querySelector("[data-mode=Walk]").hidden = !place.demoWalk;
    el("walk-note").hidden = !!place.demoWalk;
    title.setAttribute("aria-describedby","selected");
    el("entry").hidden = true;
    el("choose").hidden = false;
    el("travel").hidden = false;
    resetFocus();
  }
  field.oninput = () => { feedback.stop(); stop(); message(""); quick(); };
  el("edit").onclick = () => {
    feedback.stop();
    document.querySelector(".skyline").hidden = false;
    el("choose").hidden = true;
    el("travel").hidden = true;
    el("entry").hidden = false;
    title.textContent = "Where to?";
    title.removeAttribute("aria-describedby");
    message("");
    quick();
    if (window.hanoiGestures?.enabled) resetFocus();
    else field.select();
  };
  voice.onclick = () => {
    feedback.stop();
    if (timer) { stop(); message("Voice entry canceled."); return; }
    voice.querySelector("span").textContent = "Stop listening";
    message("Listening… (demo)");
    // Same simulated destination as the original Screen 01. No microphone access.
    timer = setTimeout(() => {
      stop();
      field.value = trip.query = places[0].name;
      remember();
      message("Heard " + trip.query + ". Search to continue.");
    }, 1800);
  };
  window.addEventListener("pagehide", stop);
  el("search-form").onsubmit = e => {
    e.preventDefault();
    feedback.stop();
    if (timer) { stop(); message("Voice entry stopped. Check the destination and search again."); return; }
    const text = fold(field.value);
    if (!text) { field.focus(); message("Type a place or use Voice search."); return; }
    const found = places.filter(place => names(place).some(name => fold(name).includes(text)));
    if (found.length === 1) { choose(found[0]); return; }
    list(found, "Search results");
    message(found.length ? found.length + " places found." : "No match for “" + field.value + "”. Try another name or address.");
  };
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.onclick = () => {
      trip.service = button.dataset.mode;
      trip.pickup = null;
      if (trip.service === "Walk") beginWalk("destination");
      else go("pickup");
    };
  }
  quick();
}

async function setupGates() {
  const top = el("top");
  if (!top.querySelector("button")) navButton("Back", () => navigate("search", [], newTrip(), null));
  const backButton = top.querySelector("button");
  backButton.innerHTML = icon("back") + '<span class="sr">Back</span>';
  const confirm = el("confirm");
  const request = el("call-request");
  const callNote = "Please call me when you arrive.";
  request.checked = trip.note.startsWith(callNote);
  request.onchange = () => {
    feedback.stop();
    feedback.pulse("select");
    const otherNotes = trip.note.startsWith(callNote) ? trip.note.slice(callNote.length).trimStart() : trip.note;
    trip.note = request.checked ? [callNote, otherNotes].filter(Boolean).join(" ") : otherNotes;
    remember();
  };
  const group = el("gates");
  const indices = await findCampusPickups();
  indices.sort((a,b) => pickups[a].metres - pickups[b].metres);
  // Direct preview uses a sample trip, but leaves the pickup choice to the rider.
  if (!trail.length && !trip.previewStarted) trip.pickup = null;
  trip.previewStarted = true;
  const rows = [];
  function select(index) {
    if (trip.pickup !== index) {
      feedback.stop();
      feedback.pulse("select");
    }
    trip.pickup = index;
    rows.forEach(({row,id}) => {
      row.setAttribute("aria-checked",String(id === index));
      row.tabIndex = id === (index ?? indices[0]) ? 0 : -1;
    });
    confirm.disabled = index == null;
    remember();
  }
  for (const id of indices) {
    const gate = pickups[id], row = document.createElement("button");
    row.className = "gate";
    row.setAttribute("role","radio");
    const nearest = id === indices[0] ? " · Nearest" : "";
    const inside = gate.name.includes("HUST Entrance");
    const side = inside ? "Inside gate" : "Street side";
    const condition = gate.report ? "Blockage reported at sign" : "Sidewalk condition unknown";
    row.innerHTML = `
      <span class="radio" aria-hidden="true"></span>
      <span class="gate-name" lang="vi"></span>
      <span class="street">${side}</span>
      <span class="distance">${icon("walk")}${gate.metres} m<span class="sr"> on foot</span>${nearest}</span>
      <span class="condition ${gate.report ? "alert" : ""}">
        ${icon(gate.report ? "warn" : "unknown")}${condition}
      </span>
      <span class="selection" aria-hidden="true"></span>`;
    row.querySelector(".gate-name").textContent = gate.name.replace(" (HUST Entrance)", "");
    const streetName = gate.address.split(",")[0];
    if (!gate.name.includes(streetName)) {
      const street = document.createElement("span");
      street.lang = "vi";
      street.textContent = streetName;
      row.querySelector(".street").append(" · ", street);
    }
    if (gate.report) {
      row.querySelector(".condition").setAttribute("aria-label", gate.report);
    }
    row.onclick = () => select(id);
    rows.push({row,id});
    group.append(row);
  }
  group.onkeydown = e => {
    if (window.hanoiGestures?.enabled || !["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const direction = ["ArrowUp","ArrowLeft"].includes(e.key) ? -1 : 1;
    const i = rows.findIndex(entry => entry.row === e.target);
    const {row,id} = rows[(i+direction+rows.length)%rows.length];
    select(id);
    row.focus();
  };
  select(trip.pickup);
  confirm.onclick = () => { if (trip.pickup != null) completeSetting("sharing"); };
}
