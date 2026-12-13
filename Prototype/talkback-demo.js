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
  const opener = document.createElement("button");
  opener.id = "preferences-button";
  opener.setAttribute("aria-label", "Preferences");
  opener.setAttribute("aria-haspopup", "dialog");
  opener.title = "Preferences";
  opener.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
    </svg><span>Preferences</span>`;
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
    <p id="voice-note">When off, you can still use Repeat and your screen reader.</p>
    <button class="sharing-control" role="switch" data-pref="vibration">
      <span>Vibration</span><span class="switch-track" aria-hidden="true"></span>
    </button>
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
  };
  opener.onclick = () => openPhoneDialog(dialog);
  window.addEventListener("resize", () => {
    const active = surface.querySelector('dialog[open]');
    if(active) positionPhoneDialog(active);
  });
  dialog.querySelector("#preferences-done").onclick = () => dialog.close();
  dialog.onclose = () => opener.focus({preventScroll:true});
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
