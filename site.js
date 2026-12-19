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
