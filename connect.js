// /connect — harness picker, OS detection, copy buttons, deep-link probe.
// Progressive enhancement only: with JS off, every panel stays visible.
(function () {
  var picker = document.getElementById("connect-picker");
  if (!picker) return;

  var chips = Array.prototype.slice.call(picker.querySelectorAll(".connect-chip"));
  var panels = Array.prototype.slice.call(picker.querySelectorAll(".connect-panel"));
  var chipsBox = picker.querySelector(".connect-chips");

  // Conversion steps on this page are copies, harness picks and deep-link
  // clicks, not links to the console, so cookie-consent.js never sees them on
  // its own. It owns consent and the allowlist; this only names the step.
  function track(name, props) {
    try {
      if (window.zeroQuarryMarketing && window.zeroQuarryMarketing.track) {
        window.zeroQuarryMarketing.track(name, props || {});
      }
    } catch (e) {}
  }
  function harnessOf(el) {
    var panel = el && el.closest && el.closest(".connect-panel");
    return panel ? panel.id.replace(/^panel-/, "") : "";
  }

  function detectOS() {
    var s = "";
    try { s = ((navigator.userAgentData && navigator.userAgentData.platform) || "") + " " + (navigator.userAgent || ""); } catch (e) {}
    s = s.toLowerCase();
    if (/win/.test(s)) return "win";
    if (/mac|iphone|ipad|ipod|darwin/.test(s)) return "mac";
    if (/android|linux|cros|x11/.test(s)) return "linux";
    return "";
  }

  // Generic always leads and is the default panel; the five named harnesses
  // reorder behind it by detected OS. Ordering is a heuristic, never a claim:
  // the page cannot see which apps are installed — the deep-link click is
  // the real install probe.
  var ORDER = {
    mac: ["claude-desktop", "claude-code", "cursor", "vscode", "codex"],
    win: ["cursor", "vscode", "claude-desktop", "claude-code", "codex"],
    linux: ["claude-code", "vscode", "codex", "cursor", "claude-desktop"]
  };

  function chipFor(name) {
    return chips.filter(function (c) { return c.getAttribute("data-harness") === name; })[0];
  }

  var os = detectOS();
  var order = ORDER[os] || [];
  if (order.length && chipsBox) {
    order.forEach(function (name) {
      var chip = chipFor(name);
      if (chip) chipsBox.appendChild(chip);
    });
  }
  // A campaign link can name the harness (?harness=chatgpt), and a visitor
  // arriving from ChatGPT (an ad or a shared answer) starts on its panel.
  // Read from this page's own URL and referrer only; nothing is stored.
  function requestedHarness() {
    var named = "";
    var source = "";
    try {
      var params = new URLSearchParams(window.location.search);
      named = (params.get("harness") || "").toLowerCase();
      source = (params.get("utm_source") || "").toLowerCase();
    } catch (e) {}
    if (named && chipFor(named)) return named;
    var referrerHost = "";
    try { referrerHost = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
    if (/(^|\.)(chatgpt\.com|openai\.com)$/.test(referrerHost) || /chatgpt|openai/.test(source)) {
      return chipFor("chatgpt") ? "chatgpt" : "";
    }
    return "";
  }
  var preferredChip = chipFor(requestedHarness()) || chipFor("generic") || chips[0];

  function activate(name) {
    chips.forEach(function (c) {
      var on = c.getAttribute("data-harness") === name;
      c.classList.toggle("active", on);
      if (on) c.setAttribute("aria-selected", "true");
      else c.removeAttribute("aria-selected");
    });
    panels.forEach(function (p) {
      p.classList.toggle("active", p.id === "panel-" + name);
    });
  }
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var name = chip.getAttribute("data-harness");
      activate(name);
      track("connect_harness_selected", { harness: name });
    });
  });
  if (preferredChip) activate(preferredChip.getAttribute("data-harness"));

  // Windows: swap POSIX-quoted commands for the double-quote-escaped form.
  if (os === "win") {
    Array.prototype.forEach.call(document.querySelectorAll("code[data-win]"), function (code) {
      code.textContent = code.getAttribute("data-win");
    });
  }

  // Copy buttons read the current text of their target <code>, so the
  // Windows swap above flows through automatically.
  Array.prototype.forEach.call(document.querySelectorAll(".connect-copy"), function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy-code"));
      if (!target) return;
      var original = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", original);
      var flash = function (label, cls) {
        btn.classList.add(cls);
        btn.textContent = label;
        setTimeout(function () {
          btn.classList.remove(cls);
          btn.textContent = original;
        }, 2400);
      };
      copyText(target.textContent, function () {
        flash("Copied \u2713", "copied");
        // Counted only when the clipboard actually took the command.
        track("connect_command_copied", {
          harness: harnessOf(btn) || "none",
          step: btn.closest(".connect-step-card") ? "ask_agent" : "add_server",
          command: target.id.replace(/^cmd-/, "")
        });
      }, function () {
        // Never claim a copy that did not happen: the visitor would paste
        // stale clipboard content into a terminal. Select the command so a
        // manual copy is one keystroke away.
        selectText(target);
        flash(/mac/i.test(navigator.platform || "") ? "Press \u2318C to copy" : "Press Ctrl+C to copy", "copy-failed");
      });
    });
  });

  // Copies text, then calls onSuccess or onFailure. Tries the async clipboard
  // API first and falls back to execCommand, whose result is checked rather
  // than assumed.
  function copyText(text, onSuccess, onFailure) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess, function () {
        (legacyCopy(text) ? onSuccess : onFailure)();
      });
    } else {
      (legacyCopy(text) ? onSuccess : onFailure)();
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy") === true; } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function selectText(node) {
    try {
      var range = document.createRange();
      range.selectNodeContents(node);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    } catch (e) {}
  }

  // Deep-link probe: if the click never blurs the page, the harness never
  // opened (or the OS doesn't know the scheme) — reveal the manual path.
  Array.prototype.forEach.call(document.querySelectorAll("a[data-deeplink]"), function (link) {
    link.addEventListener("click", function () {
      var panel = link.closest(".connect-panel");
      var fallback = panel && panel.querySelector(".connect-fallback");
      var scheme = (link.getAttribute("href") || "").split(":")[0].toLowerCase();
      track("connect_deeplink_clicked", { harness: harnessOf(link), target: scheme });
      if (!fallback) return;
      fallback.classList.remove("show");
      var opened = false;
      var onOpen = function () { opened = true; cleanup(); };
      var timer = setTimeout(function () { cleanup(); if (!opened) { fallback.classList.add("show"); track("connect_deeplink_fallback_shown", { harness: harnessOf(link), target: scheme }); } }, 1800);
      function cleanup() {
        clearTimeout(timer);
        window.removeEventListener("blur", onOpen);
        document.removeEventListener("visibilitychange", onVisible);
      }
      function onVisible() { if (document.hidden) onOpen(); }
      window.addEventListener("blur", onOpen);
      document.addEventListener("visibilitychange", onVisible);
    });
  });

  // Phones and tablets: the agent runs on a computer, so give the visitor a
  // way to carry this page there instead of a dead end. The link keeps this
  // visit's campaign parameters so the later desktop visit is still counted
  // against the ad or post that produced it. Share, copy and mailto collect
  // nothing: the visitor picks the recipient in their own app.
  function handoffUrl() {
    var url = new URL(window.location.origin + window.location.pathname);
    try {
      var params = new URLSearchParams(window.location.search);
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "harness"].forEach(function (key) {
        var value = params.get(key);
        if (value) url.searchParams.set(key, value);
      });
    } catch (e) {}
    url.searchParams.set("handoff", "mobile");
    return url.toString();
  }
  if (/android|iphone|ipad|ipod|mobile|silk/i.test(navigator.userAgent || "")) {
    var note = document.getElementById("connect-mobile");
    if (note) {
      note.classList.add("show");
      var link = handoffUrl();
      var share = note.querySelector('[data-handoff="share"]');
      if (share && navigator.share) {
        share.hidden = false;
        share.addEventListener("click", function () {
          navigator.share({ title: "Connect your agent to ZeroQuarry", url: link }).then(function () {
            track("connect_link_shared", { method: "share" });
          }, function () {});
        });
      }
      var copy = note.querySelector('[data-handoff="copy"]');
      if (copy) {
        copy.addEventListener("click", function () {
          copyText(link, function () {
            copy.classList.add("copied");
            copy.textContent = "Link copied \u2713";
            track("connect_link_shared", { method: "copy" });
          }, function () {
            copy.textContent = "Couldn't copy \u2014 use Share or Email";
          });
        });
      }
      var email = note.querySelector('[data-handoff="email"]');
      if (email) {
        email.setAttribute("href", "mailto:?subject=" + encodeURIComponent("Connect my agent to ZeroQuarry")
          + "&body=" + encodeURIComponent("Open this on the computer where your agent runs: " + link));
        email.addEventListener("click", function () { track("connect_link_shared", { method: "email" }); });
      }
    }
  }
})();
