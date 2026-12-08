(function () {
  if (window.__ALETRO_AWARENESS_MODULE__) return;
  window.__ALETRO_AWARENESS_MODULE__ = true;

  const SCENARIOS = [
    {
      id: "upi-refund",
      title: "UPI Refund & QR Trap",
      badge: "UPI / QR Fraud",
      sender: "VM-REFUND",
      prompt: "You asked a seller/support chat about a failed Rs.1,250 refund. They send a link/QR saying: 'Scan QR or open upi://pay?pa=refundclaim@okicici&pn=RefundDesk&am=1250 and enter UPI PIN to receive refund immediately.'",
      redFlags: [
        "UPI PIN is only for sending money or approving a debit—never needed to receive a refund.",
        "Unverified VPA (refundclaim@okicici) pretending to be an instant refund desk."
      ],
      safeChoice: {
        label: "Decline & Check Official App / Statement Directly",
        outcome: "Smart move! Refunds are credited automatically or via official order/bank screens—never through a PIN prompt or random UPI link. Block the sender and report on Chakshu if unsolicited."
      },
      riskyChoice: {
        label: "Open UPI Link & Enter UPI PIN to Claim Refund",
        outcome: "Trap triggered! Entering your UPI PIN authorizes a payment out of your account instead of crediting money. If money was lost, call 1930 immediately and note the UPI reference ID."
      },
      safetyRules: [
        "Never enter your UPI PIN to receive cashback, refunds, or payments.",
        "Check payee VPA and name carefully before approving any UPI request.",
        "Report unsolicited fraud messages/calls on Sanchar Saathi Chakshu."
      ]
    },
    {
      id: "digital-arrest",
      title: "Digital Arrest / Parcel Threat",
      badge: "Authority Impersonation",
      sender: "+919900112244",
      prompt: "You get a video call/message claiming to be Cyber Cell & Customs: 'A parcel with contraband was found in your name. Do not disconnect or tell anyone—stay on camera and transfer Rs.25,000 verification deposit.'",
      redFlags: [
        "'Digital arrest' over video/audio calls does not exist under Indian law.",
        "Isolating you ('do not disconnect / do not tell family') and demanding money is classic coercion."
      ],
      safeChoice: {
        label: "Disconnect Call, Do Not Pay & Verify Independently",
        outcome: "Spot on! Hanging up immediately breaks the psychological pressure. Genuine law enforcement never demands transfer of funds to 'clear' your name over a call."
      },
      riskyChoice: {
        label: "Stay on Call & Pay 'Verification / Clearance' Amount",
        outcome: "High-risk trap! Scammers escalate demands once you pay or comply under fear. Disconnect right away, preserve call/chat evidence, and call 1930 if any transfer occurred."
      },
      safetyRules: [
        "Treat any demand for money during a 'police/cyber/customs/court' call as a scam.",
        "Never stay isolated on a live video call under threats or secrecy orders.",
        "Call 1930 or visit cybercrime.gov.in immediately if funds were debited."
      ]
    },
    {
      id: "tanglish-kyc",
      title: "Tanglish Bank Block + OTP",
      badge: "KYC & OTP Phishing",
      sender: "+919840112233",
      prompt: "SMS/WhatsApp says: 'Ungal bank account inniki block aagum! Udane KYC update pannunga illana OTP share pannunga: hxxps://sbi-kyc-verify.xyz/login'",
      redFlags: [
        "Urgent deadline ('inniki block aagum / udane') to rush you.",
        "Lookalike domain (sbi-kyc-verify.xyz) instead of official bank domains, plus OTP bait."
      ],
      safeChoice: {
        label: "Ignore Link, Open Official Bank App & Never Share OTP",
        outcome: "Well done! Banks never ask you to share an OTP or update KYC via random .xyz links. Checking inside your official banking app or branch keeps your account safe."
      },
      riskyChoice: {
        label: "Click Link, Enter Details & Share OTP",
        outcome: "Account takeover risk! Fake login pages harvest credentials and OTPs in real time. Immediately lock cards/netbanking, contact your bank, and report via 1930 / Chakshu."
      },
      safetyRules: [
        "Never share OTP, PIN, CVV, or passwords with anyone calling or messaging.",
        "Always type or open official bank/service apps yourself instead of clicking SMS/chat links.",
        "Report spam/fraudulent SMS headers or numbers on Sanchar Saathi Chakshu."
      ]
    },
    {
      id: "apk-screenshare",
      title: "APK File & Screen-Share Trap",
      badge: "Malware / Remote Access",
      sender: "AD-SUPPRT",
      prompt: "Someone claiming to be support says: 'Install KYC_Update.apk or turn on AnyDesk/screen sharing so we can fix your pending mandate.'",
      redFlags: [
        "APK files from chat/browser bypass Play Store safety checks and can read SMS/OTPs or hijack banking apps.",
        "Screen sharing / remote control lets attackers watch screens and approve actions."
      ],
      safeChoice: {
        label: "Refuse APK & Screen Sharing; Uninstall Any Suspicious App",
        outcome: "Great call! Never sideload APK files from messages or share your screen during support/financial chats. If an APK was installed, enable Airplane Mode and remove the app."
      },
      riskyChoice: {
        label: "Install APK or Share Screen with Caller",
        outcome: "Severe device risk! Malicious APKs and screen sharing expose OTPs and banking screens. Turn on Airplane Mode immediately, uninstall unknown apps, and alert your bank & 1930."
      },
      safetyRules: [
        "Never install .apk files sent over WhatsApp, Telegram, SMS, or unverified sites.",
        "Never enable screen sharing or remote-access tools when asked over a call/chat.",
        "If exposed, switch to Airplane Mode first, then contact your bank and 1930."
      ]
    }
  ];

  function openAwarenessModal() {
    const modal = document.getElementById("aletro-awareness-modal");
    if (modal) {
      modal.style.display = "flex";
      renderScenario(SCENARIOS[0].id);
    }
  }

  function applyNavLinkStyle(btn) {
    btn.className = "";
    btn.style.cssText = [
      "background:rgba(45,212,191,0.08);",
      "color:#F1F5F9;",
      "border:1px solid rgba(45,212,191,0.45);",
      "border-radius:8px;",
      "padding:6px 12px;",
      "font-size:0.86rem;",
      "font-weight:500;",
      "line-height:1.25;",
      "cursor:pointer;",
      "display:inline-flex;",
      "align-items:center;",
      "vertical-align:middle;",
      "transition:background 0.15s ease,color 0.15s ease,border-color 0.15s ease;"
    ].join("");
    btn.addEventListener("mouseenter", () => {
      btn.style.background = "rgba(45,212,191,0.18)";
      btn.style.borderColor = "#2DD4BF";
      btn.style.color = "#FFFFFF";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.background = "rgba(45,212,191,0.08)";
      btn.style.borderColor = "rgba(45,212,191,0.45)";
      btn.style.color = "#F1F5F9";
    });
  }

  function injectNavAndModal() {
    let navBtn = document.getElementById("aletro-nav-awareness-btn");
    if (!navBtn) {
      navBtn = document.createElement("button");
      navBtn.type = "button";
      navBtn.id = "aletro-nav-awareness-btn";
      navBtn.textContent = "Awareness";

      const candidates = Array.from(document.querySelectorAll("a, button, span, div"));
      const scannerEl = candidates.find((el) => {
        const txt = (el.textContent || "").trim();
        return txt === "Scanner" && el.children.length === 0;
      });

      if (scannerEl && scannerEl.parentElement) {
        applyNavLinkStyle(navBtn);
        scannerEl.parentElement.insertBefore(navBtn, scannerEl.nextSibling);
      } else {
        navBtn.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:9998;background:#0F766E;color:#FFFFFF;border:1px solid #2DD4BF;border-radius:999px;padding:10px 16px;font-size:0.85rem;font-weight:700;cursor:pointer;box-shadow:0 10px 25px rgba(0,0,0,0.4);";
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
        "background:rgba(4,9,20,0.78);backdrop-filter:blur(4px);",
        "padding:20px;overflow-y:auto;align-items:center;justify-content:center;"
      ].join("");

      modal.innerHTML = [
        '<div id="aletro-awareness-card" style="width:100%;max-width:760px;background:#0B1426;color:#F8FAFC;border:1px solid #1E293B;border-radius:16px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.55);font-family:inherit;">',
        '  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">',
        '    <div>',
        '      <div style="font-size:0.72rem;letter-spacing:0.08em;text-transform:uppercase;color:#2DD4BF;font-weight:700;">Interactive Scam Defense Lab</div>',
        '      <h2 style="margin:4px 0 0 0;font-size:1.25rem;color:#FFFFFF;">How Scams Work &amp; How to Stay Safe</h2>',
        '    </div>',
        '    <button type="button" id="aletro-close-awareness" style="background:#1E293B;color:#F8FAFC;border:1px solid #334155;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:0.82rem;">Close</button>',
        '  </div>',
        '  <div id="aletro-scenario-tabs" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;"></div>',
        '  <div id="aletro-scenario-body" style="background:#111D35;border:1px solid #1E293B;border-radius:12px;padding:16px;"></div>',
        '  <div style="margin-top:14px;padding:12px 14px;border-radius:10px;background:#0F292A;border:1px solid #115E59;font-size:0.82rem;line-height:1.5;color:#CCFBF1;">',
        '    <strong>Official India Reporting Channels:</strong> Call <a href="tel:1930" style="color:#5EEAD4;font-weight:700;">1930</a> or file at <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:700;">cybercrime.gov.in</a> for financial fraud, and report suspected scam calls/SMS/WhatsApp on <a href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:700;">Sanchar Saathi Chakshu</a>.',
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

  function renderScenario(scenarioId) {
    const sc = SCENARIOS.find((s) => s.id === scenarioId) || SCENARIOS[0];
    const tabsEl = document.getElementById("aletro-scenario-tabs");
    const bodyEl = document.getElementById("aletro-scenario-body");
    if (!tabsEl || !bodyEl) return;

    tabsEl.innerHTML = SCENARIOS.map((item) => {
      const active = item.id === sc.id;
      return '<button type="button" data-sc-id="' + item.id + '" style="padding:7px 11px;border-radius:8px;border:1px solid ' +
        (active ? "#2DD4BF" : "#334155") + ";background:" + (active ? "#134E4A" : "#111D35") +
        ';color:#F8FAFC;font-size:0.78rem;font-weight:600;cursor:pointer;">' + item.title + "</button>";
    }).join("");

    tabsEl.querySelectorAll("button[data-sc-id]").forEach((btn) => {
      btn.addEventListener("click", () => renderScenario(btn.getAttribute("data-sc-id")));
    });

    bodyEl.innerHTML = [
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">',
      '  <span style="font-size:0.75rem;padding:3px 8px;border-radius:999px;background:#1E293B;color:#2DD4BF;font-weight:700;">' + sc.badge + "</span>",
      '  <span style="font-size:0.75rem;color:#94A3B8;">Sender: ' + sc.sender + "</span>",
      "</div>",
      '<p style="margin:0 0 12px 0;padding:10px 12px;border-radius:8px;background:#0B1426;border:1px solid #26354F;font-size:0.86rem;line-height:1.5;color:#E2E8F0;">"' + sc.prompt + '"</p>',
      '<div style="font-size:0.78rem;font-weight:700;color:#FBBF24;margin-bottom:6px;">What would you do? Pick an action to see how the scam plays out:</div>',
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">',
      '  <button type="button" id="aletro-choice-safe" style="flex:1;min-width:220px;padding:9px 12px;border-radius:8px;border:1px solid #10B981;background:#064E3B;color:#ECFDF5;font-size:0.8rem;font-weight:600;cursor:pointer;text-align:left;">Safe Move: ' + sc.safeChoice.label + "</button>",
      '  <button type="button" id="aletro-choice-risky" style="flex:1;min-width:220px;padding:9px 12px;border-radius:8px;border:1px solid #F43F5E;background:#4C0519;color:#FFE4E6;font-size:0.8rem;font-weight:600;cursor:pointer;text-align:left;">Test Trap: ' + sc.riskyChoice.label + "</button>",
      "</div>",
      '<div id="aletro-choice-feedback" style="display:none;padding:10px 12px;border-radius:8px;font-size:0.82rem;line-height:1.5;margin-bottom:12px;"></div>',
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">',
      '  <div style="background:#0B1426;border:1px solid #1E293B;border-radius:8px;padding:10px;">',
      '    <div style="font-size:0.78rem;font-weight:700;color:#F87171;margin-bottom:5px;">Red Flags to Spot</div>',
      '    <ul style="margin:0;padding-left:16px;font-size:0.78rem;line-height:1.45;color:#CBD5E1;">' + sc.redFlags.map((r) => "<li>" + r + "</li>").join("") + "</ul>",
      "  </div>",
      '  <div style="background:#0B1426;border:1px solid #1E293B;border-radius:8px;padding:10px;">',
      '    <div style="font-size:0.78rem;font-weight:700;color:#34D399;margin-bottom:5px;">How to Stay Safe</div>',
      '    <ul style="margin:0;padding-left:16px;font-size:0.78rem;line-height:1.45;color:#CBD5E1;">' + sc.safetyRules.map((sRule) => "<li>" + sRule + "</li>").join("") + "</ul>",
      "  </div>",
      "</div>"
    ].join("");

    const feedbackEl = document.getElementById("aletro-choice-feedback");
    document.getElementById("aletro-choice-safe").addEventListener("click", () => {
      feedbackEl.style.display = "block";
      feedbackEl.style.background = "#064E3B";
      feedbackEl.style.border = "1px solid #10B981";
      feedbackEl.style.color = "#ECFDF5";
      feedbackEl.innerHTML = "<strong>Outcome:</strong> " + sc.safeChoice.outcome;
    });

    document.getElementById("aletro-choice-risky").addEventListener("click", () => {
      feedbackEl.style.display = "block";
      feedbackEl.style.background = "#4C0519";
      feedbackEl.style.border = "1px solid #F43F5E";
      feedbackEl.style.color = "#FFE4E6";
      feedbackEl.innerHTML = "<strong>What Happens in This Scam:</strong> " + sc.riskyChoice.outcome;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectNavAndModal);
  } else {
    injectNavAndModal();
  }
})();