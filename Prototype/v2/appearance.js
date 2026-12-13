// Only presentation and feedback preferences are shared between V2 screens.
const preferences = (() => {
  const root = document.documentElement;
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  const open = document.createElement("button");
  open.className = "settings";
  open.setAttribute("aria-haspopup", "dialog");
  open.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>
    </svg>Accessibility`;
  const dialog = document.createElement("dialog");
  dialog.id = "preferences";
  dialog.setAttribute("aria-labelledby", "settings-title");
  dialog.innerHTML = `
    <h2 id="settings-title" tabindex="-1">Accessibility</h2>
    <div class="settings-body">
      <label>Theme
        <select id="theme">
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
          <option value="contrast">High contrast</option>
        </select>
      </label>
      <label>Text size
        <select id="size">
          <option>100%</option><option>125%</option><option>150%</option><option>200%</option>
        </select>
      </label>
      <label class="toggle"><input type="checkbox" id="voice-enabled" aria-describedby="voice-hint" checked>Automatic voice guidance</label>
      <p id="voice-hint">Turn off to use your screen reader. You can still replay cues.</p>
      <label>Walking cues
        <select id="detail-level"><option>Detailed</option><option>Brief</option></select>
      </label>
      <label>Speech speed
        <select id="rate">
          <option value="0.75">0.75×</option>
          <option value="1" selected>1×</option>
          <option value="1.25">1.25×</option>
          <option value="1.5">1.5×</option>
        </select>
      </label>
      <button id="sample" class="secondary">Preview voice</button>
      <label class="toggle"><input type="checkbox" id="vibration" checked>Vibration</label>
      <p id="vibration-note" hidden>Vibration is unavailable in this browser.</p>
      <p role="status" id="sample-status"></p>
    </div>
    <button class="primary" id="close-settings">Done</button>`;
  document.querySelector(".phone").append(open);
  document.body.append(dialog);

  const voice = el("voice-enabled");
  const vibration = el("vibration");
  const theme = el("theme");
  const size = el("size");
  const rate = el("rate");
  const level = el("detail-level");

  function apply() {
    const dark = theme.value === "system" ? systemDark.matches : theme.value !== "light";
    root.classList.toggle("dark", dark);
    root.classList.toggle("contrast", theme.value === "contrast");
    root.style.fontSize = size.value;
    const toggle = el("audio");
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(voice.checked));
      toggle.querySelector(".voice-state").textContent = voice.checked ? "On" : "Off";
    }
  }
  for (const field of dialog.querySelectorAll("select, input")) {
    const key = field === voice ? "hp-voice" : "hp-" + field.id;
    try {
      const saved = localStorage.getItem(key);
      if (field.type === "checkbox") field.checked = saved !== "off";
      else if (Array.from(field.options).some(option => option.value === saved)) field.value = saved;
    } catch {}
    field.onchange = () => {
      const value = field.type === "checkbox" ? (field.checked ? "on" : "off") : field.value;
      try { localStorage.setItem(key, value); } catch {}
      feedback.stop();
      apply();
      if (field === vibration) {
        if (vibration.checked) feedback.pulse("select");
        else navigator.vibrate?.(0);
      }
      field.scrollIntoView({block: "nearest"});
    };
  }
  if (!navigator.vibrate) {
    vibration.checked = false;
    vibration.disabled = true;
    vibration.setAttribute("aria-describedby", "vibration-note");
    el("vibration-note").hidden = false;
  }
  apply();
  systemDark.addEventListener("change", apply);
  open.onclick = () => {
    feedback.stop();
    dialog.showModal();
    el("settings-title").focus();
    dialog.scrollTop = 0;
  };
  el("sample").onclick = () => {
    const text = level.value === "Brief" ? "Turn left now. Then walk 60 metres." :
      "Turn left now. Then walk 60 metres. Keep Hồ Tiền on your right.";
    feedback.play(text, el("sample"));
  };
  el("close-settings").onclick = () => dialog.close();
  dialog.onclose = () => {
    feedback.stop();
    el("sample-status").textContent = "";
    open.focus();
  };
  // Put facilitator controls after the trip in reading and focus order.
  document.addEventListener("DOMContentLoaded", () => {
    const demo = document.querySelector(".demo-mode");
    if (demo) document.body.append(demo);
  });
  return {
    get automatic() { return voice.checked; },
    get brief() { return level.value === "Brief"; },
    get rate() { return Number(rate.value); },
    get vibration() { return vibration.checked; },
    toggleVoice() { voice.click(); }
  };
})();
