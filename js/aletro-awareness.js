(function () {
  if (window.__ALETRO_AWARENESS_MODULE__) return;
  window.__ALETRO_AWARENESS_MODULE__ = true;

  var SCENARIOS = [
    {
      id: "upi-refund",
      title: "UPI Refund Roulette",
      tag: "UPI & QR Trap",
      summary: "Fake refund links & UPI PIN traps while claiming money back.",
      sender: "VM-REFUND",
      prompt: "Support chat says: 'Your Rs.1,250 refund is stuck! Tap upi://pay?pa=refundclaim@okicici&pn=RefundDesk&am=1250 and enter your UPI PIN to receive refund right now.'",
      clues: ["UPI PIN", "refundclaim@okicici", "receive refund"],
      clueTip: "Entering a UPI PIN sends money out--you never type a PIN to receive a refund.",
      safeLabel: "Nope! Check my official order/bank app myself",
      safeOutcome: "Dodged cleanly! Real refunds land automatically or inside your official app--never behind a PIN prompt or random UPI link.",
      trapLabel: "Tap link & type UPI PIN to grab Rs.1,250",
      trapOutcome: "That PIN just authorized a debit instead of a refund. If real money ever goes out, call 1930 right away and save the UPI reference ID.",
      redFlags: [
        "UPI PIN is only for sending money or approving a debit--never needed to receive a refund.",
        "Unverified UPI ID (refundclaim@okicici) pretending to be an instant refund desk."
      ],
      safetyRules: [
        "UPI PIN = paying out. Never enter it to collect money or refunds.",
        "Always double-check payee ID and name before approving UPI.",
        "Report unsolicited fraud messages/calls on Sanchar Saathi Chakshu."
      ]
    },
    {
      id: "digital-arrest",
      title: "Digital Arrest Drama",
      tag: "Fake Police / Customs",
      summary: "Video call threats, fake parcel seizures & secrecy pressure.",
      sender: "+919900112244",
      prompt: "A video caller claims to be Cyber Cell & Customs: 'A parcel with banned items is in your name! Do not hang up or tell anyone--stay on video call and pay Rs.25,000 clearance fee.'",
      clues: ["Do not hang up", "tell anyone", "pay Rs.25,000"],
      clueTip: "There is no such thing as 'digital arrest' on video call, and police/customs do not ask for clearance transfers.",
      safeLabel: "Hang up, breathe & verify via official channels",
      safeOutcome: "Zero drama, total win! Scammers rely on panic and isolation--hanging up immediately breaks their script.",
      trapLabel: "Stay on video call & send 'clearance' money",
      trapOutcome: "Classic fear trap! Once money moves, scammers invent new 'fees.' Disconnect immediately, keep evidence, and call 1930 if funds were sent.",
      redFlags: [
        "'Digital arrest' over video/audio calls does not exist under Indian law.",
        "Forcing secrecy ('do not hang up / tell anyone') and demanding money is coercion."
      ],
      safetyRules: [
        "No police, cyber cell, court, or customs officer conducts 'digital arrest.'",
        "Never pay 'verification' or 'clearance' fees to avoid arrest.",
        "Call 1930 or visit cybercrime.gov.in right away if money was transferred."
      ]
    },
    {
      id: "tanglish-kyc",
      title: "Tanglish Panic + OTP",
      tag: "Urgent KYC Phishing",
      summary: "Urgent Tanglish account-block alerts, fake links & OTP bait.",
      sender: "+919840112233",
      prompt: "Message pops up: 'Ungal bank account inniki block aagum! Udane KYC update pannunga illana OTP share pannunga: hxxps://sbi-kyc-verify.xyz/login'",
      clues: ["inniki block aagum", "OTP share pannunga", "sbi-kyc-verify.xyz"],
      clueTip: "Fake urgency ('inniki / udane'), OTP requests, and lookalike domains like .xyz are classic phishing signals.",
      safeLabel: "Skip the link & open my real bank app",
      safeOutcome: "Smooth dodge! Real banks do not push sketchy links asking you to hand over an OTP.",
      trapLabel: "Click link & share the OTP fast",
      trapOutcome: "Fake login pages grab details and OTPs live. Lock your card/banking access immediately, alert your bank, and report via 1930 / Chakshu.",
      redFlags: [
        "High-pressure deadline ('inniki block aagum / udane') to make you rush.",
        "Lookalike link (sbi-kyc-verify.xyz) plus OTP sharing demand."
      ],
      safetyRules: [
        "Never share OTP, PIN, CVV, or passwords--even with someone claiming to help.",
        "Open official bank apps or websites yourself instead of tapping SMS/chat links.",
        "Report spam/fraud SMS headers or numbers on Sanchar Saathi Chakshu."
      ]
    },
    {
      id: "apk-screenshare",
      title: "APK & Screen-Share Trap",
      tag: "Malware & Remote Trap",
      summary: "Suspicious APK downloads & screen-sharing / remote support lures.",
      sender: "AD-SUPPRT",
      prompt: "Someone claiming to be helpdesk texts: 'Download KYC_Update.apk or turn on AnyDesk / screen sharing so we can fix your account right now.'",
      clues: ["KYC_Update.apk", "AnyDesk", "screen sharing"],
      clueTip: "Random APK files and live screen sharing can let scammers read OTPs or peek at banking screens.",
      safeLabel: "Block & refuse APK / screen sharing",
      safeOutcome: "Clean escape! Never sideload APK files from chat or share your screen during support requests.",
      trapLabel: "Install the APK or share my screen",
      trapOutcome: "If an APK was installed or screen shared, switch to Airplane Mode first, uninstall suspicious apps, and contact your bank & 1930.",
      redFlags: [
        "APK files from chat/browser bypass Play Store checks and risk banking/SMS access.",
        "Screen sharing / remote tools let attackers watch your screen live."
      ],
      safetyRules: [
        "Avoid installing .apk files sent through WhatsApp, Telegram, SMS, or random links.",
        "Never turn on screen sharing or remote-control apps for callers/chatters.",
        "If exposed, switch to Airplane Mode first, then call your bank and 1930."
      ]
    }
  ];

  var viewMode = "picker";
  var activeId = null;
  var xp = 0;
  var solved = {};

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateXp() {
    var xpEl = document.getElementById("aletro-xp-badge");
    if (xpEl) {
      xpEl.textContent = "Street-Smart XP: " + xp + " / 100";
    }
  }

  function buildPromptHtml(sc) {
    var html = esc(sc.prompt);
    var clues = sc.clues || [];
    for (var i = 0; i < clues.length; i++) {
      var target = esc(clues[i]);
      var idx = html.toLowerCase().indexOf(target.toLowerCase());
      if (idx !== -1) {
        var exact = html.slice(idx, idx + target.length);
        var btn = '<button type="button" data-action="clue" data-clue="' + target + '" style="display:inline;background:rgba(251,191,36,0.2);color:#FDE68A;border:1px dashed #FBBF24;border-radius:6px;padding:1px 6px;font-family:inherit;font-size:inherit;font-weight:700;cursor:pointer;">[CLUE] ' + exact + "</button>";
        html = html.slice(0, idx) + btn + html.slice(idx + target.length);
      }
    }
    return html;
  }

  function renderPicker() {
    var topBar = document.getElementById("aletro-scenario-tabs");
    var bodyEl = document.getElementById("aletro-scenario-body");
    if (topBar) topBar.innerHTML = "";
    if (!bodyEl) return;

    var cardsHtml = "";
    for (var i = 0; i < SCENARIOS.length; i++) {
      var sc = SCENARIOS[i];
      var done = !!solved[sc.id];
      cardsHtml +=
        '<button type="button" data-action="pick-module" data-sc-id="' + sc.id + '" style="display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:14px;border-radius:12px;border:1px solid ' +
        (done ? "#10B981" : "#2A3F66") + ";background:" + (done ? "rgba(6,78,59,0.35)" : "#091122") +
        ';color:#F8FAFC;cursor:pointer;text-align:left;transition:transform 0.14s ease,border-color 0.14s ease;">' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:8px;">' +
        '    <span style="font-size:0.72rem;padding:2px 8px;border-radius:999px;background:rgba(45,212,191,0.16);color:#5EEAD4;font-weight:700;">' + esc(sc.tag) + "</span>" +
        '    <span style="font-size:0.72rem;font-weight:700;color:' + (done ? "#6EE7B7" : "#FBBF24") + ';">' + (done ? "COMPLETED (+25 XP)" : "START MODULE ->") + "</span>" +
        "  </div>" +
        '  <div style="font-size:0.98rem;font-weight:800;color:#FFFFFF;">' + esc(sc.title) + "</div>" +
        '  <div style="font-size:0.78rem;line-height:1.45;color:#CBD5E1;">' + esc(sc.summary) + "</div>" +
        "</button>";
    }

    bodyEl.innerHTML =
      '<div style="margin-bottom:12px;">' +
      '  <div style="font-size:0.95rem;font-weight:800;color:#FFFFFF;margin-bottom:3px;">First, pick which scam module you want to practice:</div>' +
      '  <div style="font-size:0.8rem;color:#94A3B8;">Click any card below to open only that module\'s interactive simulator.</div>' +
      "</div>" +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">' + cardsHtml + "</div>";
  }

  function renderSelectedModule(sc) {
    var topBar = document.getElementById("aletro-scenario-tabs");
    var bodyEl = document.getElementById("aletro-scenario-body");
    if (topBar) {
      topBar.innerHTML =
        '<button type="button" data-action="back-picker" style="padding:7px 12px;border-radius:999px;border:1px solid #5EEAD4;background:#0F766E;color:#FFFFFF;font-size:0.78rem;font-weight:700;cursor:pointer;"><- Choose Another Module</button>' +
        '<span style="display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;background:#091122;border:1px solid #263859;color:#99F6E4;font-size:0.78rem;font-weight:700;">Active Module: ' + esc(sc.title) + "</span>";
    }
    if (!bodyEl) return;

    var rfHtml = "";
    for (var i = 0; i < sc.redFlags.length; i++) {
      rfHtml += "<li>" + esc(sc.redFlags[i]) + "</li>";
    }

    var srHtml = "";
    for (var j = 0; j < sc.safetyRules.length; j++) {
      srHtml += "<li>" + esc(sc.safetyRules[j]) + "</li>";
    }

    bodyEl.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">' +
      '  <span style="font-size:0.75rem;padding:3px 10px;border-radius:999px;background:rgba(45,212,191,0.16);color:#5EEAD4;font-weight:700;">' + esc(sc.tag) + "</span>" +
      '  <span style="font-size:0.75rem;color:#CBD5E1;">Sender: <strong>' + esc(sc.sender) + "</strong> (Click [CLUE] buttons in text)</span>" +
      "</div>" +
      '<div style="margin:0 0 12px 0;padding:12px 14px;border-radius:10px;background:#091122;border:1px solid #263859;font-size:0.86rem;line-height:1.7;color:#F8FAFC;">"' + buildPromptHtml(sc) + '"</div>' +
      '<div id="aletro-interactive-banner" style="margin-bottom:12px;padding:10px 12px;border-radius:10px;background:rgba(30,41,59,0.75);border:1px solid #334155;color:#E2E8F0;font-size:0.82rem;line-height:1.5;">' +
      "<strong>Try it:</strong> Click a <strong>[CLUE]</strong> chip above or pick <strong>[SAFE]</strong> / <strong>[TRAP]</strong> below." +
      "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">' +
      '  <button type="button" data-action="safe" style="flex:1;min-width:220px;padding:10px 12px;border-radius:10px;border:1px solid #10B981;background:#065F46;color:#FFFFFF;font-size:0.8rem;font-weight:700;cursor:pointer;text-align:left;">[SAFE] ' + esc(sc.safeLabel) + " (+25 XP)</button>" +
      '  <button type="button" data-action="trap" style="flex:1;min-width:220px;padding:10px 12px;border-radius:10px;border:1px solid #F43F5E;background:#881337;color:#FFFFFF;font-size:0.8rem;font-weight:700;cursor:pointer;text-align:left;">[TRAP] ' + esc(sc.trapLabel) + "</button>" +
      "</div>" +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">' +
      '  <div style="background:#091122;border:1px solid #1E2E4D;border-radius:10px;padding:11px;">' +
      '    <div style="font-size:0.78rem;font-weight:700;color:#FCA5A5;margin-bottom:5px;">Red Flags</div>' +
      '    <ul style="margin:0;padding-left:16px;font-size:0.78rem;line-height:1.45;color:#E2E8F0;">' + rfHtml + "</ul>" +
      "  </div>" +
      '  <div style="background:#091122;border:1px solid #1E2E4D;border-radius:10px;padding:11px;">' +
      '    <div style="font-size:0.78rem;font-weight:700;color:#6EE7B7;margin-bottom:5px;">How to Stay Safe</div>' +
      '    <ul style="margin:0;padding-left:16px;font-size:0.78rem;line-height:1.45;color:#E2E8F0;">' + srHtml + "</ul>" +
      "  </div>" +
      "</div>";
  }

  function renderCurrentView() {
    if (viewMode === "module" && activeId) {
      var found = SCENARIOS[0];
      for (var i = 0; i < SCENARIOS.length; i++) {
        if (SCENARIOS[i].id === activeId) {
          found = SCENARIOS[i];
          break;
        }
      }
      renderSelectedModule(found);
    } else {
      renderPicker();
    }
  }

  function setBanner(bg, border, color, html) {
    var b = document.getElementById("aletro-interactive-banner");
    if (!b) return;
    b.style.background = bg;
    b.style.borderColor = border;
    b.style.color = color;
    b.innerHTML = html;
  }

  function handleModalClick(e) {
    var modal = document.getElementById("aletro-awareness-modal");
    if (!modal) return;
    var el = e.target;
    while (el && el !== modal) {
      var act = el.getAttribute ? el.getAttribute("data-action") : null;
      if (el.id === "aletro-close-awareness" || e.target === modal) {
        modal.style.display = "none";
        return;
      }
      if (act === "pick-module") {
        activeId = el.getAttribute("data-sc-id");
        viewMode = "module";
        renderCurrentView();
        return;
      }
      if (act === "back-picker") {
        viewMode = "picker";
        renderCurrentView();
        return;
      }
      if (act === "clue") {
        var scClue = SCENARIOS.find(function (x) { return x.id === activeId; }) || SCENARIOS[0];
        setBanner(
          "rgba(251,191,36,0.18)",
          "#FBBF24",
          "#FDE68A",
          "<strong>Clue (" + esc(el.getAttribute("data-clue")) + "):</strong> " + esc(scClue.clueTip)
        );
        return;
      }
      if (act === "safe") {
        var scSafe = SCENARIOS.find(function (x) { return x.id === activeId; }) || SCENARIOS[0];
        if (!solved[scSafe.id]) {
          solved[scSafe.id] = true;
          xp = Math.min(100, xp + 25);
          updateXp();
        }
        setBanner(
          "rgba(6,78,59,0.92)",
          "#10B981",
          "#ECFDF5",
          "<strong>[SAFE MOVE]</strong> " + esc(scSafe.safeOutcome)
        );
        return;
      }
      if (act === "trap") {
        var scTrap = SCENARIOS.find(function (x) { return x.id === activeId; }) || SCENARIOS[0];
        setBanner(
          "rgba(76,5,25,0.92)",
          "#F43F5E",
          "#FFE4E6",
          "<strong>[TRAP TRIGGERED]</strong> " + esc(scTrap.trapOutcome)
        );
        return;
      }
      el = el.parentElement;
    }
    if (e.target === modal) {
      modal.style.display = "none";
    }
  }

  function init() {
    var navBtn = document.getElementById("aletro-nav-awareness-btn");
    if (!navBtn) {
      navBtn = document.createElement("button");
      navBtn.type = "button";
      navBtn.id = "aletro-nav-awareness-btn";
      navBtn.textContent = "* Awareness";
      navBtn.style.cssText =
        "background:linear-gradient(135deg,#0D9488 0%,#2563EB 100%);" +
        "color:#FFFFFF;border:1px solid #99F6E4;border-radius:999px;" +
        "padding:6px 14px;font-size:0.86rem;font-weight:700;cursor:pointer;" +
        "display:inline-flex;align-items:center;gap:6px;vertical-align:middle;";

      var all = document.querySelectorAll("a, button, span, div");
      var scanner = null;
      for (var i = 0; i < all.length; i++) {
        if ((all[i].textContent || "").trim() === "Scanner" && all[i].children.length === 0) {
          scanner = all[i];
          break;
        }
      }
      if (scanner && scanner.parentElement) {
        scanner.parentElement.insertBefore(navBtn, scanner.nextSibling);
      } else {
        navBtn.style.position = "fixed";
        navBtn.style.right = "18px";
        navBtn.style.bottom = "18px";
        navBtn.style.zIndex = "9998";
        document.body.appendChild(navBtn);
      }
    }

    navBtn.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var modal = document.getElementById("aletro-awareness-modal");
      if (modal) {
        viewMode = "picker";
        modal.style.display = "flex";
        renderCurrentView();
      }
    };

    var modal = document.getElementById("aletro-awareness-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "aletro-awareness-modal";
      modal.style.cssText =
        "display:none;position:fixed;inset:0;z-index:9999;" +
        "background:rgba(4,9,20,0.82);padding:20px;overflow-y:auto;" +
        "align-items:center;justify-content:center;";

      modal.innerHTML =
        '<div style="width:100%;max-width:780px;background:#0B1426;color:#F8FAFC;border:1px solid #233554;border-radius:18px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.65);font-family:inherit;">' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">' +
        '    <div>' +
        '      <div style="font-size:0.72rem;letter-spacing:0.08em;text-transform:uppercase;color:#5EEAD4;font-weight:800;">Scam-Dodger Playground</div>' +
        '      <h2 style="margin:3px 0 0 0;font-size:1.25rem;color:#FFFFFF;">Outsmart Scams Before They Outsmart You</h2>' +
        '    </div>' +
        '    <div style="display:flex;align-items:center;gap:10px;">' +
        '      <div id="aletro-xp-badge" style="background:rgba(45,212,191,0.15);border:1px solid #5EEAD4;color:#99F6E4;padding:5px 11px;border-radius:999px;font-size:0.78rem;font-weight:700;">Street-Smart XP: 0 / 100</div>' +
        '      <button type="button" id="aletro-close-awareness" style="background:#1E293B;color:#FFFFFF;border:1px solid #475569;border-radius:999px;padding:6px 13px;cursor:pointer;font-size:0.82rem;font-weight:700;">Close</button>' +
        '    </div>' +
        '  </div>' +
        '  <div id="aletro-scenario-tabs" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;"></div>' +
        '  <div id="aletro-scenario-body" style="background:#111E38;border:1px solid #223456;border-radius:14px;padding:16px;"></div>' +
        '  <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:#0F292A;border:1px solid #14B8A6;font-size:0.82rem;line-height:1.5;color:#CCFBF1;">' +
        '    <strong>Need Real-World Help?</strong> Call <a href="tel:1930" style="color:#5EEAD4;font-weight:700;">1930</a> or report at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:700;">cybercrime.gov.in</a> for financial fraud, and report scam calls/SMS/WhatsApp on <a href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:700;">Sanchar Saathi Chakshu</a>.' +
        '  </div>' +
        '</div>';

      document.body.appendChild(modal);
      modal.addEventListener("click", handleModalClick);
      renderCurrentView();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();