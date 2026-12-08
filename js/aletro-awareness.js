(function () {
  if (window.__ALETRO_AWARENESS_MODULE__) return;
  window.__ALETRO_AWARENESS_MODULE__ = true;

  const SCENARIOS = [
    {
      id: "upi-refund",
      title: "UPI Refund Roulette",
      emoji: "💸",
      badge: "UPI & QR Trap",
      sender: "VM-REFUND",
      prompt: "Support chat says: 'Your Rs.1,250 refund is stuck! Tap upi://pay?pa=refundclaim@okicici&pn=RefundDesk&am=1250 and enter your UPI PIN to receive refund right now.'",
      clues: ["UPI PIN", "refundclaim@okicici", "receive refund"],
      clueTip: "Entering a UPI PIN sends money out—you never type a PIN to receive a refund!",
      safeChoice: {
        label: "Nope! Check my official order/bank app myself",
        points: 25,
        outcome: "Dodged cleanly! Real refunds land automatically or inside your official app—never behind a PIN prompt or random UPI link."
      },
      riskyChoice: {
        label: "Tap link & type UPI PIN to grab Rs.1,250",
        points: 0,
        outcome: "Ouch—that PIN just approved a debit instead of a refund! If real money ever goes out, call 1930 right away and save the UPI reference ID."
      },
      safetyRules: [
        "UPI PIN = paying out. Never enter it to collect money or refunds.",
        "Always double-check payee VPA and name before approving UPI.",
        "Report unsolicited fraud messages/calls on Sanchar Saathi Chakshu."
      ]
    },
    {
      id: "digital-arrest",
      title: "Drama Call 'Digital Arrest'",
      emoji: "🎭",
      badge: "Fake Police / Customs",
      sender: "+919900112244",
      prompt: "A video caller in a uniform claims to be Cyber Cell & Customs: 'A parcel with banned items is in your name! Do not hang up or tell anyone—stay on video call and pay Rs.25,000 clearance fee.'",
      clues: ["Do not hang up", "tell anyone", "pay Rs.25,000"],
      clueTip: "There is no such thing as 'digital arrest' on video call, and police/customs don't ask for clearance transfers.",
      safeChoice: {
        label: "Hang up, breathe & verify via official channels",
        points: 25,
        outcome: "Zero drama, total win! Scammers rely on panic and isolation—hanging up immediately breaks their script."
      },
      riskyChoice: {
        label: "Stay on video call & send 'clearance' money",
        points: 0,
        outcome: "Classic fear trap! Once money moves, scammers invent new 'fees.' Disconnect immediately, keep evidence, and call 1930 if funds were sent."
      },
      safetyRules: [
        "No police, cyber cell, court, or customs officer conducts 'digital arrest.'",
        "Never pay 'verification' or 'clearance' fees to avoid arrest.",
        "Call 1930 or visit cybercrime.gov.in right away if money was transferred."
      ]
    },
    {
      id: "tanglish-kyc",
      title: "Tanglish Panic + OTP Bait",
      emoji: "⚡",
      badge: "Urgent KYC Phishing",
      sender: "+919840112233",
      prompt: "Message pops up: 'Ungal bank account inniki block aagum! Udane KYC update pannunga illana OTP share pannunga: hxxps://sbi-kyc-verify.xyz/login'",
      clues: ["inniki block aagum", "OTP share pannunga", "sbi-kyc-verify.xyz"],
      clueTip: "Fake urgency ('inniki / udane'), OTP requests, and lookalike domains like .xyz are classic phishing signals.",
      safeChoice: {
        label: "Skip the link & open my real bank app",
        points: 25,
        outcome: "Smooth dodge! Real banks don't push sketchy links asking you to hand over an OTP."
      },
      riskyChoice: {
        label: "Click link & share the OTP fast",
        points: 0,
        outcome: "Uh oh—fake login pages grab details and OTPs live. Lock your card/banking access immediately, alert your bank, and report via 1930 / Chakshu."
      },
      safetyRules: [
        "Never share OTP, PIN, CVV, or passwords—even with someone claiming to help.",
        "Open official bank apps or websites yourself instead of tapping SMS/chat links.",
        "Report spam/fraud SMS headers or numbers on Sanchar Saathi Chakshu."
      ]
    },
    {
      id: "apk-screenshare",
      title: "Sneaky APK & Screen-Share",
      emoji: "🕵️",
      badge: "Malware & Remote Trap",
      sender: "AD-SUPPRT",
      prompt: "Someone claiming to be helpdesk texts: 'Download KYC_Update.apk or turn on AnyDesk / screen sharing so we can fix your account right now.'",
      clues: ["KYC_Update.apk", "AnyDesk", "screen sharing"],
      clueTip: "Random APK files and live screen sharing can let scammers read OTPs or peek at banking screens.",
      safeChoice: {
        label: "Block & refuse APK / screen sharing",
        points: 25,
        outcome: "Clean escape! Never sideload APK files from chat or share your screen during support requests."
      },
      riskyChoice: {
        label: "Install the APK or share my screen",
        points: 0,
        outcome: "Risky move! If an APK was installed or screen shared, switch to Airplane Mode first, uninstall suspicious apps, and contact your bank & 1930."
      },
      safetyRules: [
        "Avoid installing .apk files sent through WhatsApp, Telegram, SMS, or random links.",
        "Never turn on screen sharing or remote-control apps for callers/chatters.",
        "If exposed, switch to Airplane Mode first, then call your bank and 1930."
      ]
    }
  ];

  let streetSmartScore = 0;
  const solvedIds = new Set();

  function injectPlayfulStyles() {
    if (document.getElementById("aletro-playful-style")) return;
    const style = document.createElement("style");
    style.id = "aletro-playful-style";
    style.textContent = [
      "@keyframes aletroWiggle {",
      "  0%, 100% { transform: rotate(0deg) scale(1); }",
      "  25% { transform: rotate(-3deg) scale(1.04); }",
      "  75% { transform: rotate(3deg) scale(1.04); }",
      "}",
      "@keyframes aletroPopIn {",
      "  0% { opacity: 0; transform: translateY(8px) scale(0.98); }",
      "  100% { opacity: 1; transform: translateY(0) scale(1); }",
      "}",
      "#aletro-nav-awareness-btn {",
      "  background: linear-gradient(135deg, #0D9488 0%, #2563EB 100%) !important;",
      "  color: #FFFFFF !important;",
      "  border: 1px solid rgba(153, 246, 228, 0.65) !important;",
      "  border-radius: 999px !important;",
      "  padding: 6px 14px !important;",
      "  font-size: 0.86rem !important;",
      "  font-weight: 700 !important;",
      "  line-height: 1.25 !important;",
      "  cursor: pointer !important;",
      "  display: inline-flex !important;",
      "  align-items: center !important;",
      "  gap: 6px !important;",
      "  vertical-align: middle !important;",
      "  box-shadow: 0 4px 14px rgba(13, 148, 136, 0.35) !important;",
      "  transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease !important;",
      "}",
      "#aletro-nav-awareness-btn:hover {",
      "  animation: aletroWiggle 0.42s ease;",
      "  box-shadow: 0 6px 20px rgba(37, 99, 235, 0.45) !important;",
      "  filter: brightness(1.07);",
      "}",
      "#aletro-nav-awareness-btn:active {",
      "  transform: scale(0.96) !important;",
      "}",
      ".aletro-clue-chip {",
      "  display: inline-block;",
      "  background: rgba(251, 191, 36, 0.16);",
      "  color: #FDE68A;",
      "  border: 1px dashed rgba(251, 191, 36, 0.75);",
      "  border-radius: 6px;",
      "  padding: 1px 6px;",
      "  font-weight: 700;",
      "  cursor: pointer;",
      "  transition: transform 0.12s ease, background 0.12s ease;",
      "}",
      ".aletro-clue-chip:hover {",
      "  transform: scale(1.05);",
      "  background: rgba(251, 191, 36, 0.28);",
      "}",
      ".aletro-pop {",
      "  animation: aletroPopIn 0.22s ease forwards;",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function highlightClues(text, clues) {
    let html = String(text || "").replace(/</g, "&lt;");
    (clues || []).forEach((clue) => {
      const safeClue = clue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(
        new RegExp("(" + safeClue + ")", "gi"),
        '<span class="aletro-clue-chip" data-clue="$1" title="Click to inspect red flag">🔍 $1</span>'
      );
    });
    return html;
  }

  function openAwarenessModal() {
    const modal = document.getElementById("aletro-awareness-modal");
    if (modal) {
      modal.style.display = "flex";
      renderScenario(SCENARIOS[0].id);
    }
  }

  function injectNavAndModal() {
    injectPlayfulStyles();

    let navBtn = document.getElementById("aletro-nav-awareness-btn");
    if (!navBtn) {
      navBtn = document.createElement("button");
      navBtn.type = "button";
      navBtn.id = "aletro-nav-awareness-btn";
      navBtn.innerHTML = '<span>🛡️</span><span>Awareness</span>';

      const candidates = Array.from(document.querySelectorAll("a, button, span, div"));
      const scannerEl = candidates.find((el) => {
        const txt = (el.textContent || "").trim();
        return txt === "Scanner" && el.children.length === 0;
      });

      if (scannerEl && scannerEl.parentElement) {
        scannerEl.parentElement.insertBefore(navBtn, scannerEl.nextSibling);
      } else {
        navBtn.style.position = "fixed";
        navBtn.style.right = "18px";
        navBtn.style.bottom = "18px";
        navBtn.style.zIndex = "9998";
        document.body.appendChild(navBtn);
      }

      navBtn.addEventListener("click", (e) => {
        e.preventDefault();
        openAwarenessModal();
      });
    }

    if (!document.getElementById("aletro-awareness-modal")) {
      const modal = document.createElement("div");
      modal.id = "aletro-awareness-modal";
      modal.style.cssText = [
        "display:none;position:fixed;inset:0;z-index:9999;",
        "background:rgba(4,9,20,0.8);backdrop-filter:blur(5px);",
        "padding:20px;overflow-y:auto;align-items:center;justify-content:center;"
      ].join("");

      modal.innerHTML = [
        '<div id="aletro-awareness-card" class="aletro-pop" style="width:100%;max-width:780px;background:linear-gradient(180deg,#0D1830 0%,#091122 100%);color:#F8FAFC;border:1px solid #233554;border-radius:18px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.6);font-family:inherit;">',
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">',
        '    <div>',
        '      <div style="font-size:0.72rem;letter-spacing:0.08em;text-transform:uppercase;color:#5EEAD4;font-weight:800;">🎮 Scam-Dodger Playground</div>',
        '      <h2 style="margin:3px 0 0 0;font-size:1.25rem;color:#FFFFFF;">Outsmart Scams Before They Outsmart You</h2>',
        '    </div>',
        '    <div style="display:flex;align-items:center;gap:10px;">',
        '      <div id="aletro-xp-badge" style="background:rgba(45,212,191,0.14);border:1px solid rgba(45,212,191,0.5);color:#99F6E4;padding:5px 11px;border-radius:999px;font-size:0.78rem;font-weight:700;">⭐ Street-Smart XP: 0 / 100</div>',
        '      <button type="button" id="aletro-close-awareness" style="background:#1E293B;color:#F8FAFC;border:1px solid #334155;border-radius:999px;padding:6px 13px;cursor:pointer;font-size:0.82rem;font-weight:600;">✕ Close</button>',
        '    </div>',
        '  </div>',
        '  <div id="aletro-scenario-tabs" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;"></div>',
        '  <div id="aletro-scenario-body" style="background:#111E38;border:1px solid #223456;border-radius:14px;padding:16px;"></div>',
        '  <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:rgba(15,118,110,0.22);border:1px solid rgba(94,234,212,0.35);font-size:0.82rem;line-height:1.5;color:#CCFBF1;">',
        '    <strong>🚨 Need Real-World Help?</strong> Call <a href="tel:1930" style="color:#5EEAD4;font-weight:700;">1930</a> or report at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:700;">cybercrime.gov.in</a> for financial fraud, and report scam calls/SMS/WhatsApp on <a href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:700;">Sanchar Saathi Chakshu</a>.',
        '  </div>',
        '</div>'
      ].join("");

      document.body.appendChild(modal);

      document.getElementById("aletro-close-awareness").addEventListener("click", () => {
        modal.style.display = "none";
      });

      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
      });

      renderScenario(SCENARIOS[0].id);
    }
  }

  function updateXpBadge() {
    const xpEl = document.getElementById("aletro-xp-badge");
    if (xpEl) {
      xpEl.textContent = "⭐ Street-Smart XP: " + streetSmartScore + " / 100";
    }
  }

  function renderScenario(scenarioId) {
    const sc = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
    const tabsEl = document.getElementById("aletro-scenario-tabs");
    const bodyEl = document.getElementById("aletro-scenario-body");
    if (!tabsEl || !bodyEl) return;

    tabsEl.innerHTML = SCENARIOS.map((item) => {
      const active = item.id === sc.id;
      const doneMark = solvedIds.has(item.id) ? " ✓" : "";
      return '<button type="button" data-sc-id="' + item.id + '" style="padding:7px 12px;border-radius:999px;border:1px solid ' +
        (active ? "#5EEAD4" : "#334155") + ";background:" + (active ? "linear-gradient(135deg,#0F766E,#1D4ED8)" : "#0D1830") +
        ';color:#F8FAFC;font-size:0.78rem;font-weight:700;cursor:pointer;transition:transform 0.12s ease;">' +
        item.emoji + " " + item.title + doneMark + "</button>";
    }).join("");

    tabsEl.querySelectorAll("button[data-sc-id]").forEach((btn) => {
      btn.addEventListener("click", () => renderScenario(btn.getAttribute("data-sc-id")));
    });

    bodyEl.innerHTML = [
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">',
      '  <span style="font-size:0.75rem;padding:3px 10px;border-radius:999px;background:rgba(45,212,191,0.15);color:#5EEAD4;font-weight:700;">' + sc.emoji + " " + sc.badge + "</span>",
      '  <span style="font-size:0.75rem;color:#94A3B8;">From: <strong style="color:#E2E8F0;">' + sc.sender + "</strong> • Tip: tap the 🔍 chips in the message!</span>",
      "</div>",
      '<p style="margin:0 0 12px 0;padding:12px 14px;border-radius:10px;background:#091122;border:1px solid #263859;font-size:0.86rem;line-height:1.65;color:#E2E8F0;">"' + highlightClues(sc.prompt, sc.clues) + '"</p>',
      '<div id="aletro-clue-toast" style="display:none;margin-bottom:10px;padding:8px 12px;border-radius:8px;background:rgba(251,191,36,0.14);border:1px solid rgba(251,191,36,0.5);color:#FDE68A;font-size:0.8rem;"></div>',
      '<div style="font-size:0.8rem;font-weight:700;color:#FBBF24;margin-bottom:7px;">🎲 Pick your move:</div>',
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">',
      '  <button type="button" id="aletro-choice-safe" style="flex:1;min-width:220px;padding:10px 12px;border-radius:10px;border:1px solid #10B981;background:linear-gradient(135deg,#065F46,#064E3B);color:#ECFDF5;font-size:0.8rem;font-weight:700;cursor:pointer;text-align:left;">✅ ' + sc.safeChoice.label + " (+25 XP)</button>",
      '  <button type="button" id="aletro-choice-risky" style="flex:1;min-width:220px;padding:10px 12px;border-radius:10px;border:1px solid #F43F5E;background:linear-gradient(135deg,#881337,#4C0519);color:#FFE4E6;font-size:0.8rem;font-weight:700;cursor:pointer;text-align:left;">🪤 ' + sc.riskyChoice.label + "</button>",
      "</div>",
      '<div id="aletro-choice-feedback" class="aletro-pop" style="display:none;padding:10px 12px;border-radius:10px;font-size:0.82rem;line-height:1.5;margin-bottom:12px;"></div>',
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">',
      '  <div style="background:#091122;border:1px solid #1E2E4D;border-radius:10px;padding:11px;">',
      '    <div style="font-size:0.78rem;font-weight:700;color:#FCA5A5;margin-bottom:5px;">🚩 Red Flags</div>',
      '    <ul style="margin:0;padding-left:16px;font-size:0.78rem;line-height:1.45;color:#CBD5E1;">' + sc.redFlags.map((r) => "<li>" + r + "</li>").join("") + "</ul>",
      "  </div>",
      '  <div style="background:#091122;border:1px solid #1E2E4D;border-radius:10px;padding:11px;">',
      '    <div style="font-size:0.78rem;font-weight:700;color:#6EE7B7;margin-bottom:5px;">🛡️ Playbook to Stay Safe</div>',
      '    <ul style="margin:0;padding-left:16px;font-size:0.78rem;line-height:1.45;color:#CBD5E1;">' + sc.safetyRules.map((sRule) => "<li>" + sRule + "</li>").join("") + "</ul>",
      "  </div>",
      "</div>"
    ].join("");

    const toastEl = document.getElementById("aletro-clue-toast");
    bodyEl.querySelectorAll(".aletro-clue-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!toastEl) return;
        toastEl.style.display = "block";
        toastEl.innerHTML = "<strong>Clue spotted (" + chip.getAttribute("data-clue") + "):</strong> " + sc.clueTip;
      });
    });

    const feedbackEl = document.getElementById("aletro-choice-feedback");
    document.getElementById("aletro-choice-safe").addEventListener("click", () => {
      if (!solvedIds.has(sc.id)) {
        solvedIds.add(sc.id);
        streetSmartScore = Math.min(100, streetSmartScore + sc.safeChoice.points);
        updateXpBadge();
        renderScenario(sc.id);
        const updatedFeedback = document.getElementById("aletro-choice-feedback");
        if (updatedFeedback) {
          updatedFeedback.style.display = "block";
          updatedFeedback.style.background = "rgba(6,78,59,0.85)";
          updatedFeedback.style.border = "1px solid #10B981";
          updatedFeedback.style.color = "#ECFDF5";
          updatedFeedback.innerHTML = "<strong>🎉 Nice dodge!</strong> " + sc.safeChoice.outcome;
        }
        return;
      }
      feedbackEl.style.display = "block";
      feedbackEl.style.background = "rgba(6,78,59,0.85)";
      feedbackEl.style.border = "1px solid #10B981";
      feedbackEl.style.color = "#ECFDF5";
      feedbackEl.innerHTML = "<strong>🎉 Nice dodge!</strong> " + sc.safeChoice.outcome;
    });

    document.getElementById("aletro-choice-risky").addEventListener("click", () => {
      feedbackEl.style.display = "block";
      feedbackEl.style.background = "rgba(76,5,25,0.85)";
      feedbackEl.style.border = "1px solid #F43F5E";
      feedbackEl.style.color = "#FFE4E6";
      feedbackEl.innerHTML = "<strong>💥 Trap sprung!</strong> " + sc.riskyChoice.outcome;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectNavAndModal);
  } else {
    injectNavAndModal();
  }
})();