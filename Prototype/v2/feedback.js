// App speech is interruptible. Native readers use the page's headings and live regions.
const feedback = (() => {
  const speech = window.speechSynthesis;
  const patterns = {select: 40, turn: [60, 60, 60], pause: 130, complete: [90, 70, 140]};
  let currentUtterance;
  let playingButton;
  let originalLabel;

  function pulse(event) {
    if (preferences.vibration) navigator.vibrate?.(patterns[event]);
  }
  function stop() {
    currentUtterance = null;
    speech?.cancel();
    if (playingButton) {
      playingButton.textContent = originalLabel;
      playingButton = null;
    }
  }
  function report(text) {
    if (el("preferences").open) el("sample-status").textContent = "Voice unavailable. " + text;
    else if (document.body.dataset.state === "blocked") el("warning").textContent = text;
    else el("status").textContent = text;
  }

  function play(text, button) {
    const label = button && (button.querySelector("span") || button);
    const interrupted = label && label === playingButton;
    stop();
    if (interrupted) return;
    if (window.hanoiGestures?.enabled && !el("preferences").open) {
      window.hanoiGestures.announce(text);
      return;
    }
    if (!speech || !window.SpeechSynthesisUtterance) {
      report(text);
      return;
    }
    if (label) {
      playingButton = label;
      originalLabel = label.textContent;
      label.textContent = "Stop";
    }
    // Split around Vietnamese names so a compatible voice can pronounce each name.
    const names = new Set(["Hồ Tiền"]);
    for (const node of document.querySelectorAll('[lang="vi"]')) {
      const name = node.textContent.trim();
      if (name) names.add(name);
    }
    const alternatives = [...names].sort((a, b) => b.length - a.length)
      .map(name => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const parts = text.split(new RegExp("(" + alternatives.join("|") + ")", "u"));
    const vietnamese = speech.getVoices().find(voice => /^vi\b/i.test(voice.lang));
    function next() {
      while (parts.length && !/[\p{L}\d]/u.test(parts[0])) parts.shift();
      if (!parts.length) { stop(); return; }
      const part = parts.shift().trim();
      const say = new SpeechSynthesisUtterance(part);
      currentUtterance = say;
      say.lang = names.has(part) ? "vi-VN" : "en";
      if (names.has(part) && vietnamese) say.voice = vietnamese;
      say.rate = preferences.rate;
      say.onend = () => { if (currentUtterance === say) next(); };
      say.onerror = () => {
        if (currentUtterance !== say) return;
        stop();
        report(text);
      };
      speech.speak(say);
    }
    next();
  }
  window.addEventListener("pagehide", stop);
  return {play, stop, pulse};
})();
