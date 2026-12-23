/* Pinky Cloud Land homepage theme tune.
   Plays once, quietly, on a visitor's first homepage load. If the browser blocks
   autoplay, it waits for the first real tap or key press and plays once then.
   A localStorage flag (pcl-theme-played) remembers that it has played.
   The web mp3 is itself mixed down to about 20% volume, because iOS Safari ignores
   the JavaScript volume setting. */
(function () {
  "use strict";
  var KEY = "pcl-theme-played";
  var audio = document.getElementById("pcl-theme");
  var btn = document.getElementById("pcl-theme-btn");
  if (!audio || !btn) return;

  audio.loop = false;
  try { audio.volume = 1; } catch (e) {}

  function hasPlayed() {
    try { return window.localStorage.getItem(KEY) === "1"; } catch (e) { return false; }
  }
  function remember() {
    try { window.localStorage.setItem(KEY, "1"); } catch (e) {}
  }
  function setButton(playing) {
    btn.textContent = playing ? "\u266a stop theme" : "\u266a play theme";
    btn.setAttribute("aria-label", playing ? "stop the Pinky Cloud Land theme tune" : "play the Pinky Cloud Land theme tune");
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
  }

  var armed = false;
  var gestureTypes = ["pointerdown", "touchend", "keydown"];

  function disarm() {
    if (!armed) return;
    armed = false;
    gestureTypes.forEach(function (t) { document.removeEventListener(t, onGesture, true); });
  }
  function isModifierOnly(ev) {
    if (ev.type !== "keydown") return false;
    var k = ev.key || "";
    return k === "Shift" || k === "Control" || k === "Alt" || k === "Meta" || k === "Tab" || k === "Escape" || k === "CapsLock";
  }
  function onGesture(ev) {
    if (isModifierOnly(ev)) return;
    if (ev.target && btn.contains(ev.target)) return; // the button handles its own presses
    disarm();
    if (hasPlayed() || !audio.paused) return;
    playOnce();
  }
  function arm() {
    if (armed) return;
    armed = true;
    gestureTypes.forEach(function (t) { document.addEventListener(t, onGesture, true); });
  }

  function playOnce() {
    var p;
    try { audio.currentTime = 0; } catch (e) {}
    try { p = audio.play(); } catch (e) { return; }
    if (p && typeof p.then === "function") {
      p.then(function () { remember(); }).catch(function (err) {
        // Autoplay blocked (NotAllowedError): wait for a real user gesture instead.
        if (!hasPlayed()) arm();
      });
    } else {
      remember();
    }
  }

  audio.addEventListener("play", function () { setButton(true); });
  audio.addEventListener("pause", function () { setButton(false); });
  audio.addEventListener("ended", function () { setButton(false); });

  btn.hidden = false;
  setButton(false);
  btn.addEventListener("click", function () {
    disarm();
    if (!audio.paused) {
      audio.pause();
      try { audio.currentTime = 0; } catch (e) {}
      remember();
      return;
    }
    var p = audio.play();
    if (p && typeof p.then === "function") { p.then(remember).catch(function () {}); } else { remember(); }
  });

  if (!hasPlayed()) playOnce();
})();
