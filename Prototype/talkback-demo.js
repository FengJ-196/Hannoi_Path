// Browser practice mode. Native assistive technology can use the normal HTML controls.
(() => {
  const surface = document.querySelector(".phone, .panel");
  if (!surface) return;
  const panel = document.createElement("section");
  panel.className = "demo-mode";
  panel.setAttribute("aria-label", "Demo controls");
  panel.innerHTML = `
    <div class="demo-mode__inner">
      <div class="demo-mode__row">
        <button type="button" class="demo-mode__switch" role="switch" aria-label="TalkBack simulation" aria-checked="false">TalkBack demo · Off</button>
        <button type="button" class="demo-mode__help" aria-expanded="false" aria-controls="gesture-guide">Gesture guide</button>
        <div class="demo-theme" role="radiogroup" aria-label="Phone preview theme">
          <label><input type="radio" name="theme" value="light"><span>Light</span></label>
          <label><input type="radio" name="theme" value="dark"><span>Dark</span></label>
          <label><input type="radio" name="theme" value="contrast"><span>High contrast</span></label>
        </div>
        <div class="vision-preview">
          <button type="button" id="vision-toggle" aria-label="Emulate vision deficiencies" aria-pressed="false" aria-describedby="vision-description">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>
            </svg>
            <span>Emulate vision deficiencies</span>
          </button>
          <button type="button" id="vision-options" aria-label="Vision preview settings" aria-expanded="false" aria-controls="vision-settings" title="Vision preview settings">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div id="vision-settings" role="group" aria-label="Vision preview settings" hidden>
            <label for="vision-effect">Visual effect</label>
            <select id="vision-effect">
              <option value="blur">Blurred vision</option>
              <option value="contrast">Low contrast</option>
              <option value="combined">Blur and low contrast</option>
              <option value="tunnel">Tunnel vision</option>
              <option value="central">Central vision loss</option>
              <optgroup label="Color blindness">
                <option value="protanopia">Protanopia (red–green)</option>
                <option value="deuteranopia">Deuteranopia (red–green)</option>
                <option value="tritanopia">Tritanopia (blue–yellow)</option>
                <option value="grayscale">Grayscale</option>
              </optgroup>
            </select>
            <label for="vision-strength">Strength <output for="vision-strength"></output></label>
            <input type="range" id="vision-strength" min="1" max="10" value="5">
            <p id="vision-field-help" hidden>Move the pointer over the phone to look around. Move away to center the effect.</p>
            <p id="vision-description">Phone preview only. These effects approximate visual barriers. Each person’s vision is different.</p>
          </div>
        </div>
      </div>
      <div class="demo-mode__guide" id="gesture-guide" hidden>
        <p>Inside the phone or pickup panel, touch and drag slowly to explore. Swipe quickly right for the next item or left for the previous one. Double-tap anywhere inside the panel to activate the highlighted item.</p>
        <p>Walking cues and blocked-path alerts also play with the TalkBack demo off.</p>
        <p>With a mouse, drag or double-click. With a keyboard, use the left and right arrows and Enter. For Android-style touch in Chrome or Edge, open DevTools, toggle the device toolbar, and choose a phone. For actual Android TalkBack, use Normal mode.</p>
        <div class="demo-mode__row" id="gesture-shortcuts" hidden>
          <button type="button" data-step="-1">Previous item</button>
          <button type="button" data-step="1">Next item</button>
          <button type="button" data-activate>Activate item</button>
        </div>
      </div>
      <p class="demo-mode__readout" hidden></p>
    </div>`;
  document.body.prepend(panel);
  // Presenter-only state, independent of rider preferences and the booking draft.
  const preview = panel.querySelector(".vision-preview");
  const previewToggle = preview.querySelector("#vision-toggle");
  const options = preview.querySelector("#vision-options");
  const settings = preview.querySelector("#vision-settings");
  const effect = preview.querySelector("#vision-effect");
  const strength = preview.querySelector("#vision-strength");
  const previewKey = "hanoipath-vision-preview";

  // Full-strength Machado, Oliveira & Fernandes (2009) transforms in linear RGB.
  // Coefficients: https://rdrr.io/cran/palettecore/src/R/cvd.R
  const colorMatrices = {
    protanopia:    [0.152286,1.052583,-0.204868, 0.114503,0.786281,0.099216, -0.003882,-0.048116,1.051998],
    deuteranopia:  [0.367322,0.860646,-0.227968, 0.280085,0.672501,0.047413, -0.011820,0.042940,0.968881],
    tritanopia:    [1.255528,-0.076749,-0.178779, -0.078411,0.930809,0.147602, 0.004733,0.691367,0.303900]
  };
  const defs = Object.entries(colorMatrices).map(([name, rgb]) => {
    const rows = [0,3,6].map(i => rgb.slice(i,i+3).join(" ") + " 0 0");
    return '<filter id="vision-' + name + '" color-interpolation-filters="linearRGB">' +
      '<feColorMatrix type="matrix" values="' + rows.join(" ") + ' 0 0 0 1 0"/></filter>';
  });
  panel.insertAdjacentHTML("beforeend", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    defs.join("") + '</defs></svg>');

  // Use the visible portion of the phone, even on a long page or inside a scrolled dialog.
  let gaze = null;
  let fieldFrame = 0;
  function positionField() {
    fieldFrame = 0;
    if (!surface.dataset.visionField) return;
    const rect = surface.getBoundingClientRect();
    const top = Math.max(rect.top, getComputedStyle(panel).position === "sticky" ? panel.offsetHeight : 0);
    const bottom = Math.min(rect.bottom, innerHeight);
    // A modal's backdrop retargets outside pointer events to the dialog.
    const inside = gaze && gaze.x >= rect.left && gaze.x <= rect.right && gaze.y >= top && gaze.y <= bottom;
    const x = inside ? gaze.x : rect.left + rect.width / 2;
    const y = inside ? gaze.y : (top + bottom) / 2;
    const level = strength.valueAsNumber;
    const radius = surface.dataset.visionField === "tunnel" ? 0.62 - level * 0.05 : 0.06 + level * 0.035;
    surface.style.setProperty("--field-radius", rect.width * radius + "px");
    for (const layer of [surface, ...surface.querySelectorAll("dialog[open]")]) {
      const box = layer.getBoundingClientRect();
      layer.style.setProperty("--field-x", x - box.left - layer.clientLeft + "px");
      layer.style.setProperty("--field-y", y - box.top - layer.clientTop + "px");
      layer.style.setProperty("--field-scroll", layer.scrollTop + "px");
    }
  }
  function updateField(event) {
    if (!surface.dataset.visionField) return;
    gaze = event?.type === "pointermove" && event.pointerType !== "touch"
      ? {x:event.clientX, y:event.clientY} : null;
    if (!fieldFrame) fieldFrame = requestAnimationFrame(positionField);
  }
  surface.addEventListener("pointermove", updateField);
  surface.addEventListener("pointerleave", updateField);
  window.addEventListener("scroll", updateField, true);
  window.addEventListener("resize", updateField);
  new ResizeObserver(updateField).observe(surface);

  function renderPreview(on) {
    const level = strength.valueAsNumber;
    const blur = "blur(" + level * 0.5 + "px)";
    const contrast = "contrast(" + (100 - level * 8) + "%)";
    const filters = {blur, contrast, combined: blur + " " + contrast, grayscale: "grayscale(1)"};
    const mode = effect.value;
    const colorMode = Object.hasOwn(colorMatrices, mode);
    const fieldMode = mode === "tunnel" || mode === "central";
    const filter = colorMode ? "url(#vision-" + mode + ")" : filters[mode];
    surface.style.setProperty("--vision-filter", on && filter ? filter : "none");
    if (on && fieldMode) {
      surface.dataset.visionField = mode;
      updateField();
    } else {
      delete surface.dataset.visionField;
    }
    preview.querySelector("#vision-field-help").hidden = !fieldMode;
    previewToggle.setAttribute("aria-pressed", String(on));
    const label = effect.selectedOptions[0].textContent.split(" (")[0];
    previewToggle.querySelector("span").textContent = on
      ? label + " · On" : "Emulate vision deficiencies";
    previewToggle.title = on ? "Turn off vision preview" : "Turn on vision preview";
    strength.disabled = colorMode || mode === "grayscale";
    settings.querySelector("output").textContent = strength.disabled ? "Full" : level + " / 10";
  }
  function changePreview(on) {
    renderPreview(on);
    try {
      sessionStorage.setItem(previewKey, JSON.stringify({on, effect:effect.value, level:strength.value}));
    } catch { /* Keep this page usable without browser storage. */ }
  }
  function restorePreview() {
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem(previewKey)); } catch {}
    effect.value = saved?.effect || "blur";
    if (!effect.value) effect.value = "blur";
    strength.value = saved?.level || "5";
    renderPreview(saved?.on === true);
  }
  function expandPreview(open) {
    settings.hidden = !open;
    options.setAttribute("aria-expanded", String(open));
  }
  previewToggle.onclick = () => {
    changePreview(previewToggle.getAttribute("aria-pressed") !== "true");
    expandPreview(false);
  };
  options.onclick = () => expandPreview(settings.hidden);
  effect.onchange = strength.oninput = () => changePreview(true);
  preview.addEventListener("keydown", event => {
    if (event.key === "Escape" && !settings.hidden) {
      event.preventDefault();
      event.stopPropagation();
      expandPreview(false);
      options.focus();
    }
  });
  function dismissPreview(event) {
    if (!settings.hidden && !preview.contains(event.target)) expandPreview(false);
  }
  document.addEventListener("pointerdown", dismissPreview);
  document.addEventListener("focusin", dismissPreview);
  restorePreview();
  window.addEventListener("pageshow", restorePreview);
  const opener = document.createElement("button");
  opener.id = "preferences-button";
  opener.setAttribute("aria-label", "Preferences");
  opener.setAttribute("aria-haspopup", "dialog");
  opener.title = "Preferences";
  opener.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M10 2h4l.5 2.5 1.4.6L18 3.7 20.3 6l-1.4 2.1.6 1.4L22 10v4l-2.5.5-.6 1.4 1.4 2.1-2.3 2.3-2.1-1.4-1.4.6L14 22h-4l-.5-2.5-1.4-.6L6 20.3 3.7 18l1.4-2.1-.6-1.4L2 14v-4l2.5-.5.6-1.4L3.7 6 6 3.7l2.1 1.4 1.4-.6Z"/>
    <circle cx="12" cy="12" r="3.5"/>
    </svg><span class="sr">Preferences</span>`;
  document.getElementById("top").append(opener);
  const dialog = document.createElement("dialog");
  dialog.id = "preferences";
  dialog.setAttribute("aria-labelledby","preferences-title");
  dialog.innerHTML = `
    <h2 id="preferences-title" tabindex="-1" autofocus>Preferences</h2>
    <button class="sharing-control" role="switch" data-pref="contrast">
      <span>High contrast</span><span class="switch-track" aria-hidden="true"></span>
    </button>
    <button class="sharing-control" role="switch" data-pref="voice" aria-describedby="voice-note">
      <span>Automatic voice guidance</span><span class="switch-track" aria-hidden="true"></span>
    </button>
    <p id="voice-note">Repeat and screen readers still work when off.</p>
    <button class="sharing-control" role="switch" data-pref="vibration">
      <span>Vibration</span><span class="switch-track" aria-hidden="true"></span>
    </button>
    <button class="sharing-control" id="share-vision" role="switch" aria-describedby="vision-hint">
      <span>Share my vision status</span><span class="switch-track" aria-hidden="true"></span>
    </button>
    <p id="vision-hint"></p>
    <fieldset class="mic-position">
      <legend>Search microphone position</legend>
      <div>
        <label><input type="radio" name="mic-position" value="left">Left-handed</label>
        <label><input type="radio" name="mic-position" value="right">Right-handed</label>
      </div>
    </fieldset>
    <button class="action primary" id="preferences-done">Done</button>`;
  surface.append(dialog);
  const switches = dialog.querySelectorAll("[data-pref]");
  function positionPhoneDialog(target) {
    if (matchMedia("(max-width: 600px)").matches) surface.scrollIntoView({block:"start"});
    const rect = surface.getBoundingClientRect();
    const top = Math.max(0,rect.top, getComputedStyle(panel).position === "sticky" ? panel.offsetHeight : 0);
    const bottom = Math.min(innerHeight,rect.bottom);
    target.style.left = (rect.left + rect.width / 2) + "px";
    target.style.top = (top + bottom) / 2 + "px";
    target.style.maxHeight = Math.max(120, bottom - top - 24) + "px";
    target.style.width = (rect.width - 24) + "px";
  }
  window.openPhoneDialog = target => {
    positionPhoneDialog(target);
    target.showModal();
    updateField();
  };
  // Sharing belongs to the current ride draft. Never store it in feedback preferences.
  const vision = dialog.querySelector("#share-vision");
  function refreshVision(){
    const sent = ["pending","arrived","confirm","call","matched"].includes(current) ||
      (["walking","report"].includes(current) && trip.walking === "pickup");
    vision.disabled = sent || ["done","walking","report"].includes(current);
    vision.setAttribute("aria-checked",String(trip.shared));
    el("vision-hint").textContent = sent ? "Set when you requested this ride. A new ride starts private."
      : vision.disabled ? "Available when planning a ride."
      : "This ride only. Shared after acceptance.";
  }
  vision.onclick = () => {
    trip.shared = !trip.shared;
    refreshVision();
    remember();
  };
  refreshVision();
  opener.onclick = () => { refreshVision(); openPhoneDialog(dialog); };
  window.addEventListener("resize", () => {
    const active = surface.querySelector('dialog[open]');
    if(active) positionPhoneDialog(active);
  });
  dialog.querySelector("#preferences-done").onclick = () => dialog.close();
  dialog.onclose = () => opener.focus({preventScroll:true});
  const hands = dialog.querySelectorAll('input[name="mic-position"]');
  function applyHandedness() {
    const side = feedbackPrefs.rightHanded ? "right" : "left";
    surface.dataset.micPosition = side;
    for (const input of hands) input.checked = input.value === side;
  }
  for (const input of hands) input.onchange = () => {
    setFeedbackPref("rightHanded", input.value === "right");
    applyHandedness();
  };
  for (const button of switches) button.onclick = () => {
    const key = button.dataset.pref;
    setFeedbackPref(key, !feedbackPrefs[key]);
    applyTheme();
  };
  const themeControl = panel.querySelector(".demo-theme");
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");
  const themeKey = "hanoipath-theme";
  let preference;
  function applyTheme() {
    const theme = feedbackPrefs.contrast ? "contrast" : preference || (systemTheme.matches ? "dark" : "light");
    surface.dataset.theme = theme;
    for (const button of switches) button.setAttribute("aria-checked", String(feedbackPrefs[button.dataset.pref]));
    themeControl.querySelector('input[value="' + theme + '"]').checked = true;
  }
  function restoreTheme() {
    loadFeedbackPrefs();
    applyHandedness();
    try {
      const saved = localStorage.getItem(themeKey);
      preference = saved === "light" || saved === "dark" ? saved : null;
    } catch { /* Keep the in-page choice when browser storage is unavailable. */ }
    applyTheme();
  }
  themeControl.addEventListener("change", event => {
    const contrast = event.target.value === "contrast";
    setFeedbackPref("contrast", contrast);
    if (!contrast) {
      preference = event.target.value;
      try { localStorage.setItem(themeKey, preference); } catch {}
    }
    applyTheme();
  });
  restoreTheme();
  window.addEventListener("pageshow", restoreTheme);
  systemTheme.addEventListener("change", applyTheme);
  if (typeof addScreenPicker === "function") addScreenPicker(panel.querySelector(".demo-mode__row"));
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--demo-bar-height", panel.offsetHeight + "px");
  }).observe(panel);
  const toggle = panel.querySelector('[role="switch"]');
  const guide = panel.querySelector("#gesture-guide");
  const help = panel.querySelector(".demo-mode__help");
  const caption = panel.querySelector(".demo-mode__readout");
  const shortcuts = panel.querySelector("#gesture-shortcuts");
  const itemSelector = "button,a[href],input,textarea,summary,h1,h2,h3,.wf:not(.brand),.panel legend,.panel p,.panel small#caption";
  const editable = node => node?.matches("textarea,input:not([type=radio]):not([type=checkbox])");
  let enabled = false, selected = null, pointer = null, pendingTap = null, holdTimer = 0;
  let speaking = false;
  const speech = window.speechSynthesis;
  const doubleTapMs = 370;
  function announce(message) {
    caption.textContent = message;
    if (!speech || !window.SpeechSynthesisUtterance) return;
    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en";
    speaking = true;
    speech.speak(utterance);
  }
  function items() {
    const scope = surface.querySelector("dialog[open]") || surface;
    return Array.from(scope.querySelectorAll(itemSelector)).filter(node =>
      node.getClientRects().length && !node.closest('[hidden],[aria-hidden="true"]') &&
      (!node.closest("details:not([open])") || node.matches("summary")) &&
      (node.textContent.trim() || node.matches("input,textarea"))
    );
  }
  function describe(node) {
    const label = node.getAttribute("aria-label") || node.labels?.[0]?.textContent || node.textContent;
    const role = node.getAttribute("role") || (node.matches("input[type=radio]") ? "radio" : "");
    const parts = [label.trim().replace(/\s+/g, " ")];
    if (node.name === "mic-position") parts.unshift(node.closest("fieldset").querySelector("legend").textContent);
    if (role === "radio" || role === "switch") {
      const on = node.matches("input") ? node.checked : node.getAttribute("aria-checked") === "true";
      parts.push(role, role === "switch" ? (on ? "on" : "off") : (on ? "selected" : "unselected"));
    } else if (node.matches("button")) parts.push("button");
    else if (node.matches("a")) parts.push("link");
    else if (node.matches("h1,h2,h3")) parts.push("heading");
    else if (editable(node)) parts.push("text field", node.type === "password" ? "" : node.value);
    else if (node.matches("summary")) parts.push(node.parentElement.open ? "expanded" : "collapsed");
    for (const id of (node.getAttribute("aria-describedby") || "").split(/\s+/)) {
      if (id) parts.push(document.getElementById(id)?.textContent);
    }
    if (node.disabled) parts.push("unavailable");
    return parts.filter(Boolean).join(". ");
  }
  function select(node, reveal = false, force = false) {
    if (!node || (node === selected && !force)) return;
    selected?.classList.remove("gesture-focus");
    selected = node;
    node.classList.add("gesture-focus");
    if (reveal) {
      node.style.setProperty("--demo-clearance", (panel.offsetHeight + 12) + "px");
      node.scrollIntoView({block:"nearest", inline:"nearest"});
    }
    announce(describe(node));
  }
  function move(delta) {
    const ordered = items(), index = ordered.indexOf(selected);
    const next = ordered[Math.max(0, Math.min(ordered.length - 1, index + delta))];
    select(next, true, true);
  }
  function activate() {
    const node = selected;
    if (!node || !surface.contains(node) || node.disabled || node.closest("[inert]")) return;
    if (editable(node)) { node.focus(); return; }
    if (!node.matches("button,a,summary,input")) { announce(describe(node)); return; }
    node.click();
    if (node.isConnected && node === selected && node.matches('[role="radio"],[role="switch"],input,summary')) select(node,false,true);
  }
  function at(x, y) {
    const hit = document.elementFromPoint(x, y);
    if (!hit || !surface.contains(hit)) return null;
    return hit.closest("label")?.control || hit.closest(itemSelector);
  }
  function clearTap() {
    if (pendingTap) clearTimeout(pendingTap.timer);
    pendingTap = null;
  }
  function cancelGesture() { clearTimeout(holdTimer); pointer = null; clearTap(); }
  function screenChanged() {
    if (!enabled) return;
    cancelGesture();
    select(items().find(node => node.matches("h1")) || items()[0], true, true);
  }
  function setMode(on) {
    enabled = on;
    cancelGesture();
    selected?.classList.remove("gesture-focus");
    selected = null;
    surface.classList.toggle("gesture-surface", on);
    toggle.setAttribute("aria-checked", String(on));
    toggle.textContent = on ? "TalkBack demo · On" : "TalkBack demo · Off";
    caption.hidden = shortcuts.hidden = !on;
    if (speaking) { speech?.cancel(); speaking = false; }
    try { sessionStorage.setItem("hanoipath-talkback", on ? "on" : "off"); } catch {}
    if (on) screenChanged();
  }
  toggle.onclick = () => setMode(!enabled);
  help.onclick = () => { guide.hidden = !guide.hidden; help.setAttribute("aria-expanded", String(!guide.hidden)); };
  shortcuts.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.step) move(Number(button.dataset.step)); else activate();
  };
  surface.addEventListener("pointerdown", event => {
    if (!enabled || event.button !== 0) return;
    if (!event.isPrimary) { cancelGesture(); return; }
    // Once a text field is activated, leave caret placement and editing to the browser.
    if (editable(event.target) && document.activeElement === event.target) return;
    event.preventDefault();
    const x = event.clientX, y = event.clientY;
    const second = pendingTap && Math.hypot(x - pendingTap.x, y - pendingTap.y) <= 40;
    if (pendingTap && !second) select(pendingTap.node);
    clearTap();
    pointer = {id:event.pointerId, x, y, started:performance.now(), exploring:false, second};
    surface.setPointerCapture(event.pointerId);
    holdTimer = setTimeout(() => {
      if (pointer) { pointer.exploring = true; select(at(x,y)); }
    }, 190);
  });
  surface.addEventListener("pointermove", event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    if (Math.hypot(dx,dy) > 9) {
      clearTimeout(holdTimer);
      if (Math.abs(dy) > Math.abs(dx) || performance.now() - pointer.started > 320) pointer.exploring = true;
    }
    if (pointer.exploring) select(at(event.clientX,event.clientY));
  });
  surface.addEventListener("pointerup", event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    clearTimeout(holdTimer);
    const gesture = pointer;
    pointer = null;
    const x = event.clientX, y = event.clientY, dx = x-gesture.x, dy = y-gesture.y;
    if (!gesture.exploring && Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy)*1.4) {
      move(dx > 0 ? 1 : -1); return;
    }
    const node = at(x,y);
    if (gesture.exploring || Math.hypot(dx,dy)>12) { select(node); return; }
    if (gesture.second) { activate(); return; }
    // Wait for the second tap before changing focus: the pair may land on blank space
    // or on a different control from the one the rider intends to activate.
    pendingTap = {x,y,node,timer:setTimeout(() => { pendingTap=null; select(node,false,true); }, doubleTapMs)};
  });
  surface.addEventListener("pointercancel", cancelGesture);
  window.addEventListener("blur", cancelGesture);
  surface.addEventListener("click", event => {
    if (enabled && event.detail > 0 && !(editable(event.target) && document.activeElement === event.target)) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener("keydown", event => {
    if (!enabled || editable(event.target) || event.altKey || event.ctrlKey || event.metaKey ||
        !(surface.contains(event.target) || event.target === document.body)) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1);
    } else if (event.key === "Enter" && selected) { event.preventDefault(); activate(); }
  });
  surface.addEventListener("focusin", event => {
    if (enabled && event.target.matches(itemSelector)) select(event.target);
  });
  document.addEventListener("hanoipath-screen", screenChanged);
  window.hanoiGestures = {get enabled(){return enabled;}, announce};
  try { if (sessionStorage.getItem("hanoipath-talkback") === "on") setMode(true); } catch {}
})();
