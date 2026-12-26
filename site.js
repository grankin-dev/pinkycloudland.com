/* Pinky Cloud Land — lightweight progressive enhancement (zero cookies, zero trackers) */
(function () {
  // Single config spot for Greg to connect live Ko-fi & email provider URLs later:
  var CONFIG = {
    emailFormAction: "", // e.g. "https://buttondown.com/api/emails/embed-subscribe/pinkycloudland"
    kofiUrl: ""          // e.g. "https://ko-fi.com/pinkycloudland"
  };

  // Wire up email signup forms
  var forms = document.querySelectorAll("[data-email-form]");
  forms.forEach(function (form) {
    if (CONFIG.emailFormAction) {
      form.setAttribute("action", CONFIG.emailFormAction);
      form.setAttribute("method", "post");
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var status = form.querySelector("[data-form-status]");
      if (!input || !status) return;

      var value = (input.value || "").trim();
      if (!value || value.indexOf("@") === -1) {
        status.textContent = "pop in a valid email address so wibbi knows where to float your letter.";
        status.classList.add("is-visible");
        input.focus();
        return;
      }

      status.textContent = "wibbi's postbox is almost ready! our newsletter list is opening very soon — follow @pinkycloudland on x, instagram, or tiktok so you don't miss launch day.";
      status.classList.add("is-visible");
      input.value = "";
    });
  });

  // Wire up Ko-fi links once CONFIG.kofiUrl is set
  if (CONFIG.kofiUrl) {
    document.querySelectorAll("[data-kofi-link]").forEach(function (el) {
      el.setAttribute("href", CONFIG.kofiUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
      el.classList.remove("btn-soft", "hi-link-soon");
    });
  }

  // Copy-link share buttons on strip pages
  document.querySelectorAll("[data-copy-link]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var url = btn.getAttribute("data-copy-link") || window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          var original = btn.textContent;
          btn.textContent = "link copied!";
          setTimeout(function () {
            btn.textContent = original;
          }, 2000);
        });
      }
    });
  });
})();

/* Pinky Cloud Land — 3D friends banner depth fix.
   The CSS orbit relies on preserve-3d depth sorting, which some browsers (notably
   Safari on iPhone) do not apply reliably, so friends can be drawn on the wrong
   side of wibbi. When JavaScript runs, this places each friend with an ordinary
   flat transform that reproduces the same tilted orbit (same path, size, speed,
   perspective and softening) and gives each friend a z-index from its true depth:
   behind wibbi on the far half, in front of wibbi on the near half, and correctly
   ordered against the other friends. Without JavaScript the CSS orbit is kept. */
(function () {
  var orbits = document.querySelectorAll(".pcl-orbit");
  if (!orbits.length || !window.requestAnimationFrame) return;

  var TAU = Math.PI * 2;
  var reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function num(value, fallback) {
    var n = parseFloat(value);
    return isFinite(n) ? n : fallback;
  }

  Array.prototype.forEach.call(orbits, function (orbit) {
    var stage = orbit.querySelector(".pcl-orbit-stage");
    var ring = orbit.querySelector(".pcl-orbit-ring");
    var card = orbit.querySelector(".pcl-orbit-card");
    var wibbi = orbit.querySelector(".pcl-orbit-wibbi");
    var toggle = orbit.querySelector(".pcl-orbit-toggle");
    var friends = Array.prototype.slice.call(orbit.querySelectorAll(".pcl-orbit-friend"));
    if (!stage || !ring || !card || !wibbi || !friends.length) return;
    var bills = friends.map(function (f) { return f.querySelector(".pcl-orbit-bill"); });
    var imgs = friends.map(function (f) { return f.querySelector("img"); });
    if (bills.some(function (b) { return !b; }) || imgs.some(function (im) { return !im; })) return;

    var count = friends.length;
    var duration = 20000;
    var elapsed = 0;      // ms of spin time accumulated while playing
    var lastStamp = null;
    var paused = false;
    var reduced = !!(reduceQuery && reduceQuery.matches);

    // Continue from wherever the CSS animation had got to, so nothing jumps.
    try {
      var anims = ring.getAnimations ? ring.getAnimations() : [];
      for (var a = 0; a < anims.length; a++) {
        if (anims[a].animationName === "pcl-orbit-spin" && typeof anims[a].currentTime === "number" && isFinite(anims[a].currentTime)) {
          elapsed = anims[a].currentTime;
          paused = anims[a].playState === "paused";
        }
      }
      // read the period from the --dur variable (the computed animation duration can
      // read back as 0s in some WebKit builds)
      var timing = window.getComputedStyle(orbit).getPropertyValue("--dur").trim() || window.getComputedStyle(card).getPropertyValue("--dur").trim();
      var parsed = 0;
      if (timing.indexOf("ms") > -1) parsed = num(timing, 0);
      else if (timing.indexOf("s") > -1) parsed = num(timing, 0) * 1000;
      if (parsed > 0) duration = parsed;
    } catch (e) {}
    if (toggle && toggle.checked) paused = true;

    function render() {
      var cs = window.getComputedStyle(card);
      var rx = num(cs.getPropertyValue("--rx"), 326);
      var fw = num(cs.getPropertyValue("--fw"), 124);
      var sceneW = num(cs.getPropertyValue("--scene-w"), 940);
      var oy = num(cs.getPropertyValue("--oy"), 0);
      var tilt = num(cs.getPropertyValue("--tilt"), 12) * Math.PI / 180;
      var stageW = stage.getBoundingClientRect().width;
      var u = sceneW > 0 && stageW > 0 ? stageW / sceneW : 1;
      var P = num(window.getComputedStyle(stage).perspective, 1100 * u);
      if (!(P > 0)) P = 1100 * u;

      var spinDeg;
      if (reduced) spinDeg = 18;
      else spinDeg = ((elapsed % duration) / duration) * 360;

      // wibbi sits at depth 0: friends behind get a lower z-index, friends in front a higher one
      wibbi.style.zIndex = "1000";

      for (var i = 0; i < count; i++) {
        var phi = ((i * 360) / count - spinDeg) * Math.PI / 180;
        var c = Math.cos(phi);
        var x = rx * Math.sin(phi);          // left-right
        var y = rx * c * Math.sin(tilt) + oy; // tilted orbit: near half is lower
        var z = rx * c * Math.cos(tilt);      // > 0 near (in front of wibbi), < 0 far (behind)
        var s = P / (P - z * u);

        friends[i].style.transform = "translate(" + (x * s * u).toFixed(3) + "px," + (y * s * u).toFixed(3) + "px) scale(" + s.toFixed(5) + ")";
        friends[i].style.zIndex = String(Math.round(1000 + (z / rx) * 500));

        // same gentle softening at the back as the CSS version
        var deg = ((phi * 180 / Math.PI) % 360 + 360) % 360;
        var back = Math.min(deg, 360 - deg) / 180; // 0 at the very front, 1 at the very back (linear in angle, as the CSS keyframes)
        if (reduced || back < 0.001) imgs[i].style.filter = "none";
        else imgs[i].style.filter = "saturate(" + (1 - 0.18 * back).toFixed(4) + ") brightness(" + (1 + 0.05 * back).toFixed(4) + ")";
      }
    }

    function frame(stamp) {
      if (lastStamp !== null && !paused && !reduced) {
        var dt = stamp - lastStamp;
        if (dt > 0 && dt < 1000) elapsed += dt;
      }
      lastStamp = stamp;
      render();
      window.requestAnimationFrame(frame);
    }

    if (toggle) {
      toggle.addEventListener("change", function () { paused = toggle.checked; });
    }
    if (reduceQuery) {
      var onReduce = function () { reduced = !!reduceQuery.matches; render(); };
      if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", onReduce);
      else if (reduceQuery.addListener) reduceQuery.addListener(onReduce);
    }
    window.addEventListener("resize", render);
    render();
    // only switch off the CSS orbit once the first JS placement has succeeded
    orbit.classList.add("pcl-orbit-js");
    render();
    window.requestAnimationFrame(frame);
  });
})();
