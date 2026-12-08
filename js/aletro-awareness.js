(function () {
  if (window.__ALETRO_AWARENESS_MODULE__) return;
  window.__ALETRO_AWARENESS_MODULE__ = true;

  var MODULES = [
    {
      id: "upi-refund",
      title: "UPI Refund & QR",
      desc: "Refund links or QR codes asking for your UPI PIN.",
      sender: "VM-REFUND",
      message: "Your Rs.1,250 refund is pending. Open upi://pay?pa=refundclaim@okicici&pn=RefundDesk&am=1250 and enter your UPI PIN to receive the refund.",
      clues: ["UPI PIN", "refundclaim@okicici"],
      clueNote: "You never enter a UPI PIN to receive money--that PIN sends money out.",
      safeBtn: "Check official app instead",
      safeMsg: "Refunds never need a UPI PIN. Check your order or bank app directly.",
      trapBtn: "Enter UPI PIN to claim",
      trapMsg: "Typing a UPI PIN approves a payment out. If money was lost, call 1930 right away.",
      flags: [
        "UPI PIN is only for sending money or approving a debit.",
        "Unverified UPI ID claiming to be a refund desk."
      ],
      safeSteps: [
        "Never enter your UPI PIN to receive refunds or cashback.",
        "Verify payee details inside your official app before approving."
      ]
    },
    {
      id: "digital-arrest",
      title: "Digital Arrest Call",
      desc: "Video calls claiming police or customs action and demanding secrecy.",
      sender: "+919900112244",
      message: "Cyber Cell & Customs alert: A parcel was seized under your ID. Stay on video call, tell no one, and pay Rs.25,000 clearance fee.",
      clues: ["Stay on video call", "tell no one", "Rs.25,000 clearance fee"],
      clueNote: "There is no 'digital arrest' on video call, and agencies do not ask for clearance transfers.",
      safeBtn: "Hang up and verify independently",
      safeMsg: "Hanging up breaks the pressure. Law enforcement does not demand clearance fees over calls.",
      trapBtn: "Stay on call and pay fee",
      trapMsg: "Scammers use fear and secrecy to push transfers. Disconnect and call 1930 if money moved.",
      flags: [
        "Claims of 'digital arrest' or parcel seizure over a call.",
        "Pressure to stay on camera or hide the call from others."
      ],
      safeSteps: [
        "Disconnect suspicious calls and verify through official channels.",
        "Call 1930 or visit cybercrime.gov.in immediately if funds were sent."
      ]
    },
    {
      id: "tanglish-kyc",
      title: "Urgent KYC & OTP",
      desc: "Urgent account-block alerts in English or Tanglish with links or OTP asks.",
      sender: "+919840112233",
      message: "Ungal bank account inniki block aagum! Udane KYC update pannunga illana OTP share pannunga: hxxps://sbi-kyc-verify.xyz/login",
      clues: ["inniki block aagum", "OTP share pannunga", "sbi-kyc-verify.xyz"],
      clueNote: "Urgent deadlines, OTP requests, and lookalike domains (.xyz) are classic phishing signs.",
      safeBtn: "Open official bank app directly",
      safeMsg: "Banks do not ask for OTPs or send KYC links via unverified domains.",
      trapBtn: "Open link and share OTP",
      trapMsg: "Fake pages capture login details and OTPs live. Lock banking access and contact your bank.",
      flags: [
        "Urgent deadline ('inniki / udane') meant to rush you.",
        "Non-official link and request to share an OTP."
      ],
      safeSteps: [
        "Never share OTP, PIN, or CVV with anyone.",
        "Open official apps or websites yourself instead of tapping links."
      ]
    },
    {
      id: "apk-screenshare",
      title: "APK & Screen Share",
      desc: "Unexpected APK files or screen-sharing requests from support.",
      sender: "AD-SUPPRT",
      message: "Install KYC_Update.apk or enable screen sharing / AnyDesk so we can complete your verification.",
      clues: ["KYC_Update.apk", "screen sharing", "AnyDesk"],
      clueNote: "Sideloaded APK files and screen sharing can expose OTPs and banking screens.",
      safeBtn: "Refuse APK and screen share",
      safeMsg: "Never install APK files from chat or share your screen during support requests.",
      trapBtn: "Install APK or share screen",
      trapMsg: "Turn on Airplane Mode right away if an APK was installed or screen shared, then call 1930.",
      flags: [
        "APK files shared outside official app stores.",
        "Requests to share your screen or install remote-access tools."
      ],
      safeSteps: [
        "Never sideload APK files from SMS, WhatsApp, or Telegram.",
        "Never share your screen when asked over a call or chat."
      ]
    }
  ];

  var ABOUT_NOTES = {
    who: "Field note: ALETRO acts like a calm second check before you tap links, share OTPs, or trust urgent messages.",
    why: "Field note: Scammers rely on panic ('today only!', 'keep it secret!'). Pausing for 5 seconds breaks the trap.",
    what: "Field note: We combine payload scanning, interactive scam modules, and direct links to 1930 & Sanchar Saathi."
  };

  var HIW_STEPS = {
    domain: {
      stage: "STAGE 01 // OFFLINE HOSTNAME AUDIT",
      title: "Official Domain Comparison",
      sample: "sbi-kyc-verify.xyz  vs.  onlinesbi.sbi",
      verdict: "MISMATCH FLAGGED",
      detail: "Extracts URLs and inspects hostnames locally without visiting them--catching lookalike domains, .xyz/.top traps, and unverified payment links before a browser ever opens."
    },
    signals: {
      stage: "STAGE 02 // BEHAVIOR & SENDER SIGNALS",
      title: "Sender & Threat Signals",
      sample: "+919900112244 + 'Stay on video call' + 'Rs.25,000 fee'",
      verdict: "HIGH-PRESSURE PATTERN",
      detail: "Detects 10-digit personal numbers claiming police, customs, or bank authority alongside urgency triggers, UPI PIN prompts, screen-share asks, and sideloaded .apk lures."
    },
    forensics: {
      stage: "STAGE 03 // LINE-BY-LINE ACTION PLAN",
      title: "Line-by-Line Forensics",
      sample: "Line 1: Urgency  |  Line 2: Fake Link  |  Action: Verify in official app",
      verdict: "CLEAR COUNTERMEASURES",
      detail: "Breaks down each line so you see why a message is risky and what to do next--from opening your official app directly to calling 1930 or reporting via Sanchar Saathi Chakshu."
    }
  };

  var mode = "picker";
  var selectedId = null;
  var navItems = [];

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectNavSyncStyles() {
    var st = document.getElementById("aletro-nav-sync-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "aletro-nav-sync-style";
    }
    (document.body || document.head).appendChild(st);
    st.textContent =
      "html, body {" +
      "  background-color: #060D1C !important;" +
      "  color: #E2E8F0 !important;" +
      "  margin: 0 !important;" +
      "  padding: 0 !important;" +
      "  overflow-x: hidden !important;" +
      "}" +
      "header, main, section, footer, .container, .workspace-main {" +
      "  box-sizing: border-box !important;" +
      "}" +
      "main.workspace-main {" +
      "  padding: 0 0 40px 0 !important;" +
      "  margin: 0 !important;" +
      "}" +
      "main.workspace-main > .container {" +
      "  max-width: 1240px !important;" +
      "  margin: 0 auto !important;" +
      "  padding: 0 48px !important;" +
      "}" +
      "header {" +
      "  padding-left: 48px !important;" +
      "  padding-right: 48px !important;" +
      "}" +
      "header nav, header .nav, header .nav-links, nav ul, nav div {" +
      "  display: inline-flex !important;" +
      "  align-items: center !important;" +
      "  gap: 10px !important;" +
      "  flex-wrap: wrap !important;" +
      "}" +
      "body .aletro-top-nav-btn," +
      "body .aletro-top-nav-btn.is-active," +
      "body .aletro-top-nav-btn.active," +
      "body .aletro-top-nav-btn.current," +
      "body .aletro-top-nav-btn.selected {" +
      "  border: 1px solid #2DD4BF !important;" +
      "  border-radius: 10px !important;" +
      "  padding: 9px 18px !important;" +
      "  min-height: 38px !important;" +
      "  font-size: 0.92rem !important;" +
      "  font-weight: 600 !important;" +
      "  line-height: 1.25 !important;" +
      "  color: #5EEAD4 !important;" +
      "  background: rgba(13, 148, 136, 0.14) !important;" +
      "  box-shadow: none !important;" +
      "  text-shadow: none !important;" +
      "  filter: none !important;" +
      "  text-decoration: none !important;" +
      "  cursor: pointer !important;" +
      "  display: inline-flex !important;" +
      "  align-items: center !important;" +
      "  justify-content: center !important;" +
      "  vertical-align: middle !important;" +
      "  white-space: nowrap !important;" +
      "  transition: color 0.15s ease, background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease !important;" +
      "}" +
      "body .aletro-top-nav-btn:hover," +
      "body .aletro-top-nav-btn.is-active:hover," +
      "body .aletro-top-nav-btn.active:hover," +
      "body .aletro-top-nav-btn.current:hover," +
      "body .aletro-top-nav-btn.selected:hover {" +
      "  color: #99F6E4 !important;" +
      "  background: rgba(13, 148, 136, 0.24) !important;" +
      "  border-color: #5EEAD4 !important;" +
      "  box-shadow: 0 0 0 1px rgba(94, 234, 212, 0.35), 0 0 18px rgba(45, 212, 191, 0.38) !important;" +
      "}" +
      ".aletro-legacy-hiw-hidden {" +
      "  display: none !important;" +
      "  height: 0 !important;" +
      "  min-height: 0 !important;" +
      "  margin: 0 !important;" +
      "  padding: 0 !important;" +
      "  border: 0 !important;" +
      "  overflow: hidden !important;" +
      "}" +
      "#aletro-hiw-enhanced, #aletro-hiw-enhanced *, #aletro-about-us-section, #aletro-about-us-section * {" +
      "  box-sizing: border-box !important;" +
      "  min-width: 0 !important;" +
      "}" +
      "body .aletro-equal-band {" +
      "  display: block !important;" +
      "  width: 100% !important;" +
      "  max-width: 1240px !important;" +
      "  margin: 32px auto 0 auto !important;" +
      "  padding: 36px 40px !important;" +
      "  border-radius: 16px !important;" +
      "  border: 1px solid #1E293B !important;" +
      "  color: #E2E8F0 !important;" +
      "}" +
      "body #aletro-hiw-enhanced {" +
      "  background: linear-gradient(180deg, #071022 0%, #0B162C 100%) !important;" +
      "}" +
      "body #aletro-about-us-section {" +
      "  background: #091122 !important;" +
      "  overflow: hidden !important;" +
      "  transition: background 0.2s ease, border-color 0.2s ease !important;" +
      "}" +
      "body .aletro-equal-inner {" +
      "  width: 100% !important;" +
      "  max-width: 100% !important;" +
      "  margin: 0 !important;" +
      "  padding: 0 !important;" +
      "}" +
      "body .aletro-equal-header {" +
      "  display: flex !important;" +
      "  justify-content: space-between !important;" +
      "  align-items: center !important;" +
      "  gap: 16px !important;" +
      "  min-height: 34px !important;" +
      "  margin: 0 0 22px 0 !important;" +
      "  padding: 0 !important;" +
      "  flex-wrap: wrap !important;" +
      "}" +
      "body .aletro-equal-grid {" +
      "  display: grid !important;" +
      "  grid-template-columns: repeat(3, minmax(0, 1fr)) !important;" +
      "  gap: 20px !important;" +
      "  width: 100% !important;" +
      "  margin: 0 !important;" +
      "  padding: 0 !important;" +
      "  align-items: stretch !important;" +
      "}" +
      "@media (max-width: 900px) {" +
      "  body .aletro-equal-grid { grid-template-columns: 1fr !important; }" +
      "  body .aletro-equal-band { width: calc(100% - 40px) !important; margin: 24px 20px 0 20px !important; padding: 24px 20px !important; }" +
      "  main.workspace-main > .container { padding: 0 20px !important; }" +
      "  header { padding-left: 20px !important; padding-right: 20px !important; }" +
      "}" +
      "body .aletro-equal-card {" +
      "  display: flex !important;" +
      "  flex-direction: column !important;" +
      "  justify-content: space-between !important;" +
      "  gap: 14px !important;" +
      "  min-height: 196px !important;" +
      "  padding: 20px 22px !important;" +
      "  margin: 0 !important;" +
      "  border-radius: 12px !important;" +
      "  background: #0F1A30 !important;" +
      "  border: 1px solid #1E293B !important;" +
      "  border-left: 3px solid #334155 !important;" +
      "  cursor: pointer !important;" +
      "  overflow-wrap: break-word !important;" +
      "  transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease !important;" +
      "}" +
      "body .aletro-equal-card:hover {" +
      "  transform: translateY(-2px) !important;" +
      "  border-color: rgba(45, 212, 191, 0.55) !important;" +
      "  border-left-color: #2DD4BF !important;" +
      "  background: #13223E !important;" +
      "}" +
      "body .aletro-equal-card.is-active," +
      "body .aletro-equal-card.is-selected {" +
      "  border-color: #2DD4BF !important;" +
      "  border-left: 3px solid #5EEAD4 !important;" +
      "  background: #152646 !important;" +
      "  box-shadow: 0 10px 24px rgba(2, 8, 23, 0.35) !important;" +
      "}" +
      "body .aletro-equal-kicker {" +
      "  font-size: 0.72rem !important;" +
      "  font-weight: 700 !important;" +
      "  letter-spacing: 0.06em !important;" +
      "  color: #94A3B8 !important;" +
      "}" +
      "body .aletro-equal-card.is-active .aletro-equal-kicker," +
      "body .aletro-equal-card.is-selected .aletro-equal-kicker," +
      "body .aletro-equal-card:hover .aletro-equal-kicker {" +
      "  color: #5EEAD4 !important;" +
      "}" +
      "body .aletro-equal-card-title {" +
      "  font-size: 0.98rem !important;" +
      "  font-weight: 700 !important;" +
      "  color: #F8FAFC !important;" +
      "  margin: 0 !important;" +
      "  transition: color 0.16s ease !important;" +
      "}" +
      "body .aletro-equal-card.is-active .aletro-equal-card-title," +
      "body .aletro-equal-card.is-selected .aletro-equal-card-title," +
      "body .aletro-equal-card:hover .aletro-equal-card-title {" +
      "  color: #5EEAD4 !important;" +
      "}" +
      "body .aletro-equal-card-copy {" +
      "  margin: 0 !important;" +
      "  font-size: 0.84rem !important;" +
      "  line-height: 1.58 !important;" +
      "  color: #CBD5E1 !important;" +
      "}" +
      "body .aletro-equal-card-foot {" +
      "  font-size: 0.74rem !important;" +
      "  font-weight: 600 !important;" +
      "  color: #5EEAD4 !important;" +
      "}" +
      "body .aletro-equal-bottom-bar {" +
      "  width: 100% !important;" +
      "  margin: 20px 0 0 0 !important;" +
      "  padding: 16px 22px !important;" +
      "  border-radius: 12px !important;" +
      "  background: #081121 !important;" +
      "  border: 1px solid #1E293B !important;" +
      "}" +
      "body .aletro-hiw-inspector {" +
      "  display: grid !important;" +
      "  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;" +
      "  gap: 20px !important;" +
      "  align-items: center !important;" +
      "}" +
      "body .aletro-about-footer-bar {" +
      "  display: flex !important;" +
      "  justify-content: space-between !important;" +
      "  align-items: center !important;" +
      "  gap: 20px !important;" +
      "  flex-wrap: wrap !important;" +
      "}" +
      "@media (max-width: 900px) {" +
      "  body .aletro-hiw-inspector { grid-template-columns: 1fr !important; gap: 14px !important; }" +
      "}" +
      "body .aletro-about-pill {" +
      "  padding: 6px 12px !important;" +
      "  border-radius: 999px !important;" +
      "  border: 1px solid rgba(94, 234, 212, 0.35) !important;" +
      "  background: #111D35 !important;" +
      "  color: #CBD5E1 !important;" +
      "  font-size: 0.78rem !important;" +
      "  font-weight: 600 !important;" +
      "  cursor: pointer !important;" +
      "  transition: color 0.16s ease, border-color 0.16s ease, background 0.16s ease !important;" +
      "}" +
      "body .aletro-about-pill:hover, body .aletro-about-pill.is-selected {" +
      "  color: #5EEAD4 !important;" +
      "  border-color: #2DD4BF !important;" +
      "  background: rgba(13, 148, 136, 0.2) !important;" +
      "}" +
      "#aletro-awareness-section {" +
      "  max-width: 1240px !important;" +
      "  margin: 32px auto 0 auto !important;" +
      "}" +
      "footer, footer.site-footer {" +
      "  margin-top: 32px !important;" +
      "  padding: 20px 48px !important;" +
      "  border-top: 1px solid #1E293B !important;" +
      "}" +
      "@media (max-width: 900px) {" +
      "  footer, footer.site-footer { padding: 18px 20px !important; }" +
      "}";
  }

  function placeBeforeFooter(el, mainContainer) {
    if (!el) return;
    var footer = document.querySelector("footer.site-footer, footer");
    if (footer && footer.parentElement) {
      footer.parentElement.insertBefore(el, footer);
    } else if (mainContainer) {
      mainContainer.appendChild(el);
    } else if (!el.parentElement) {
      document.body.appendChild(el);
    }
  }

  function hideLegacyHowItWorksAndGaps() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("section, div"));
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || el.id === "aletro-hiw-enhanced" || el.id === "aletro-about-us-section" || el.contains(document.getElementById("aletro-hiw-enhanced"))) {
        continue;
      }
      var txt = (el.textContent || "");
      var hasHiwCards = txt.indexOf("Official Domain Comparison") !== -1 &&
        txt.indexOf("Sender & Threat Signals") !== -1 &&
        txt.indexOf("Line-by-Line Forensics") !== -1;
      if (hasHiwCards && (el.tagName === "SECTION" || el.id === "how-it-works")) {
        el.classList.add("aletro-legacy-hiw-hidden");
      }
    }

    var resultsSec = document.getElementById("results-section");
    if (resultsSec) {
      var isVisible = window.getComputedStyle(resultsSec).display !== "none";
      var hasContent = (resultsSec.innerText || "").replace(/UNKNOWN\s*[?-]\s*AWAITING SCAN/i, "").trim().length > 0;
      if (!isVisible || !hasContent) {
        resultsSec.classList.add("aletro-legacy-hiw-hidden");
      }
    }

    var allSections = Array.prototype.slice.call(document.querySelectorAll("section"));
    for (var j = 0; j < allSections.length; j++) {
      var sec = allSections[j];
      if (sec.id === "aletro-hiw-enhanced" || sec.id === "aletro-about-us-section" || sec.id === "scanner") continue;
      if (sec.querySelector("textarea, input, form")) continue;
      var visibleText = (sec.innerText || sec.textContent || "").replace(/\s+/g, "");
      if (visibleText.length === 0) {
        sec.classList.add("aletro-legacy-hiw-hidden");
      }
    }
  }

  function renderHiwInspector(stepKey) {
    var item = HIW_STEPS[stepKey] || HIW_STEPS.domain;
    var inspector = document.getElementById("aletro-hiw-inspector");
    if (!inspector) return;
    inspector.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
      '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '    <span style="font-size:0.7rem;font-weight:700;letter-spacing:0.05em;color:#5EEAD4;">' + esc(item.stage) + "</span>" +
      '    <span style="font-size:0.68rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(45,212,191,0.14);border:1px solid rgba(94,234,212,0.35);color:#99F6E4;">' + esc(item.verdict) + "</span>" +
      "  </div>" +
      '  <div style="font-size:0.8rem;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#F8FAFC;background:#101C33;padding:9px 12px;border-radius:8px;border:1px solid #1E293B;overflow-wrap:anywhere;">' + esc(item.sample) + "</div>" +
      "</div>" +
      '<div style="font-size:0.84rem;line-height:1.6;color:#CBD5E1;">' + esc(item.detail) + "</div>";
  }

  function enhanceHowItWorksSection() {
    var existing = document.getElementById("aletro-hiw-enhanced");
    var mainContainer = document.querySelector("main.workspace-main > .container");

    if (!existing) {
      existing = document.createElement("section");
      existing.id = "aletro-hiw-enhanced";
    }
    existing.className = "aletro-equal-band";
    existing.innerHTML =
      '<div class="aletro-equal-inner">' +
      '  <div class="aletro-equal-header">' +
      '    <h2 style="margin:0;font-size:1.2rem;color:#5EEAD4;letter-spacing:-0.01em;">How It Works</h2>' +
      '    <span style="font-size:0.78rem;color:#94A3B8;">Select a pipeline stage to inspect a live sample &amp; rule</span>' +
      "  </div>" +
      '  <div class="aletro-equal-grid">' +
      '    <div class="aletro-equal-card aletro-hiw-step is-active" data-hiw="domain">' +
      '      <div style="display:flex;flex-direction:column;gap:8px;">' +
      '        <span class="aletro-equal-kicker">01 // DOMAIN CHECK</span>' +
      '        <h3 class="aletro-equal-card-title">Official Domain Comparison</h3>' +
      '        <p class="aletro-equal-card-copy">Checks extracted URLs and hostnames offline against trusted domains for banks, UPI/NPCI, government portals, utilities, and couriers without opening links.</p>' +
      "      </div>" +
      '      <div class="aletro-equal-card-foot">Inspect domain check -&gt;</div>' +
      "    </div>" +
      '    <div class="aletro-equal-card aletro-hiw-step" data-hiw="signals">' +
      '      <div style="display:flex;flex-direction:column;gap:8px;">' +
      '        <span class="aletro-equal-kicker">02 // SIGNAL SCAN</span>' +
      '        <h3 class="aletro-equal-card-title">Sender &amp; Threat Signals</h3>' +
      '        <p class="aletro-equal-card-copy">Inspects 10-digit personal numbers claiming institutional authority, urgency triggers, risky actions, APK mentions, and common scam templates.</p>' +
      "      </div>" +
      '      <div class="aletro-equal-card-foot">Inspect threat signals -&gt;</div>' +
      "    </div>" +
      '    <div class="aletro-equal-card aletro-hiw-step" data-hiw="forensics">' +
      '      <div style="display:flex;flex-direction:column;gap:8px;">' +
      '        <span class="aletro-equal-kicker">03 // CLEAR BREAKDOWN</span>' +
      '        <h3 class="aletro-equal-card-title">Line-by-Line Forensics</h3>' +
      '        <p class="aletro-equal-card-copy">Shows line-by-line findings and recommended countermeasures so you can review every signal clearly.</p>' +
      "      </div>" +
      '      <div class="aletro-equal-card-foot">Inspect line breakdown -&gt;</div>' +
      "    </div>" +
      "  </div>" +
      '  <div id="aletro-hiw-inspector" class="aletro-equal-bottom-bar aletro-hiw-inspector"></div>' +
      "</div>";

    placeBeforeFooter(existing, mainContainer);
    renderHiwInspector("domain");

    if (!existing.dataset.hiwBound) {
      existing.dataset.hiwBound = "1";
      existing.addEventListener("click", function (ev) {
        var el = ev.target;
        while (el && el !== existing) {
          var stepKey = el.getAttribute ? el.getAttribute("data-hiw") : null;
          if (stepKey && HIW_STEPS[stepKey]) {
            var steps = existing.querySelectorAll(".aletro-hiw-step");
            for (var i = 0; i < steps.length; i++) {
              steps[i].classList.toggle("is-active", steps[i].getAttribute("data-hiw") === stepKey);
            }
            renderHiwInspector(stepKey);
            return;
          }
          el = el.parentElement;
        }
      });
    }

    return existing;
  }

  function scrollToHowItWorks() {
    var sec = enhanceHowItWorksSection();
    if (!sec) return;
    var rect = sec.getBoundingClientRect();
    var targetY = Math.max(0, (window.pageYOffset || document.documentElement.scrollTop || 0) + rect.top - 78);
    window.scrollTo({
      top: targetY,
      behavior: "smooth"
    });
    sec.style.borderColor = "#2DD4BF";
    setTimeout(function () {
      sec.style.borderColor = "#1E293B";
    }, 1100);
  }

  function bindBrandRefresh() {
    var header = document.querySelector("header");
    if (!header || header.dataset.aletroBrandRefreshBound === "1") return;
    header.dataset.aletroBrandRefreshBound = "1";

    var candidates = Array.prototype.slice.call(header.querySelectorAll("a, button, div, span, h1, strong"));
    var brandEl = candidates.find(function (el) {
      var txt = (el.textContent || "").trim();
      return txt.indexOf("ALETRO") === 0 && !el.classList.contains("aletro-top-nav-btn");
    });

    if (brandEl) {
      brandEl.style.cursor = "pointer";
      brandEl.addEventListener("click", function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        window.location.reload();
      }, true);
    }
  }

  function setActiveNav(targetEl) {
    for (var i = 0; i < navItems.length; i++) {
      navItems[i].classList.remove("is-active");
    }
    if (targetEl) {
      targetEl.classList.add("is-active");
    }
  }

  function selectAboutPillar(key) {
    var sec = document.getElementById("aletro-about-us-section");
    if (!sec) return;
    var pills = sec.querySelectorAll(".aletro-about-pill[data-pillar]");
    for (var i = 0; i < pills.length; i++) {
      pills[i].classList.toggle("is-selected", pills[i].getAttribute("data-pillar") === key);
    }
    var cards = sec.querySelectorAll(".aletro-about-card[data-pillar]");
    for (var j = 0; j < cards.length; j++) {
      cards[j].classList.toggle("is-selected", cards[j].getAttribute("data-pillar") === key);
    }
    var noteEl = document.getElementById("aletro-about-fun-note");
    if (noteEl && ABOUT_NOTES[key]) {
      noteEl.textContent = ABOUT_NOTES[key];
    }
  }

  function bindAboutInteractiveEffect(sec) {
    if (!sec || sec.dataset.spotlightBound === "1") return;
    sec.dataset.spotlightBound = "1";

    var baseBg = "#091122";
    sec.style.background = baseBg;

    sec.addEventListener("mousemove", function (ev) {
      var rect = sec.getBoundingClientRect();
      var x = Math.max(0, Math.min(rect.width, Math.round(ev.clientX - rect.left)));
      var y = Math.max(0, Math.min(rect.height, Math.round(ev.clientY - rect.top)));
      sec.style.background =
        "radial-gradient(280px circle at " + x + "px " + y + "px, rgba(13, 148, 136, 0.14), " + baseBg + " 75%)";
    });

    sec.addEventListener("mouseleave", function () {
      sec.style.background = baseBg;
    });

    sec.addEventListener("click", function (ev) {
      var target = ev.target;
      while (target && target !== sec) {
        var pillar = target.getAttribute ? target.getAttribute("data-pillar") : null;
        if (pillar) {
          selectAboutPillar(pillar);
          return;
        }
        var quizAns = target.getAttribute ? target.getAttribute("data-quiz") : null;
        var resEl = document.getElementById("aletro-about-quiz-result");
        if (quizAns && resEl) {
          if (quizAns === "trap") {
            resEl.style.color = "#5EEAD4";
            resEl.textContent = "Spot on! UPI PIN sends money out--never enter it to receive funds.";
          } else {
            resEl.style.color = "#FCA5A5";
            resEl.textContent = "Trap alert! Receiving money never requires your UPI PIN.";
          }
          return;
        }
        target = target.parentElement;
      }
    });
  }

  function ensureAboutSection() {
    var sec = document.getElementById("aletro-about-us-section");
    var mainContainer = document.querySelector("main.workspace-main > .container");
    if (!sec) {
      sec = document.createElement("section");
      sec.id = "aletro-about-us-section";
    }
    sec.className = "aletro-equal-band";
    sec.innerHTML =
      '<div class="aletro-equal-inner">' +
      '  <div class="aletro-equal-header">' +
      '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '      <h2 style="margin:0;font-size:1.2rem;color:#5EEAD4;letter-spacing:-0.01em;">About ALETRO</h2>' +
      '      <button type="button" class="aletro-about-pill is-selected" data-pillar="who">Who Are We</button>' +
      '      <button type="button" class="aletro-about-pill" data-pillar="why">Why We Are Here</button>' +
      '      <button type="button" class="aletro-about-pill" data-pillar="what">What We Will Do</button>' +
      "    </div>" +
      '    <span style="font-size:0.78rem;color:#94A3B8;">Indian Scam Intelligence &amp; Cyber Safety</span>' +
      "  </div>" +
      '  <div class="aletro-equal-grid">' +
      '    <div class="aletro-equal-card aletro-about-card is-selected" data-pillar="who">' +
      '      <div style="display:flex;flex-direction:column;gap:8px;">' +
      '        <span class="aletro-equal-kicker">01 // MISSION</span>' +
      '        <h3 class="aletro-equal-card-title">Who Are We</h3>' +
      '        <p class="aletro-equal-card-copy">ALETRO is a focused scam-intelligence suite built to help everyday users spot risky messages, links, and impersonation tactics before acting on them.</p>' +
      "      </div>" +
      '      <div class="aletro-equal-card-foot">Explore mission -&gt;</div>' +
      "    </div>" +
      '    <div class="aletro-equal-card aletro-about-card" data-pillar="why">' +
      '      <div style="display:flex;flex-direction:column;gap:8px;">' +
      '        <span class="aletro-equal-kicker">02 // PURPOSE</span>' +
      '        <h3 class="aletro-equal-card-title">Why We Are Here</h3>' +
      '        <p class="aletro-equal-card-copy">Scams in India move fast across UPI refunds, fake police or customs video calls, urgent KYC alerts, and APK/screen-share traps. We are here to make red flags obvious in seconds.</p>' +
      "      </div>" +
      '      <div class="aletro-equal-card-foot">Explore purpose -&gt;</div>' +
      "    </div>" +
      '    <div class="aletro-equal-card aletro-about-card" data-pillar="what">' +
      '      <div style="display:flex;flex-direction:column;gap:8px;">' +
      '        <span class="aletro-equal-kicker">03 // COMMITMENT</span>' +
      '        <h3 class="aletro-equal-card-title">What We Will Do</h3>' +
      '        <p class="aletro-equal-card-copy">We will keep scanning suspicious payloads clearly, build practical module-based scam awareness, and point users straight to official help like 1930 and Sanchar Saathi Chakshu.</p>' +
      "      </div>" +
      '      <div class="aletro-equal-card-foot">Explore commitment -&gt;</div>' +
      "    </div>" +
      "  </div>" +
      '  <div class="aletro-equal-bottom-bar aletro-about-footer-bar">' +
      '    <span id="aletro-about-fun-note" style="font-size:0.82rem;color:#CBD5E1;flex:1 1 320px;">' + esc(ABOUT_NOTES.who) + "</span>" +
      '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
      '      <span style="font-size:0.78rem;color:#94A3B8;">Quick check: UPI PIN asked to get Rs.500?</span>' +
      '      <button type="button" class="aletro-about-pill" data-quiz="trap">Trap</button>' +
      '      <button type="button" class="aletro-about-pill" data-quiz="safe">Safe</button>' +
      '      <span id="aletro-about-quiz-result" style="font-size:0.78rem;font-weight:600;"></span>' +
      "    </div>" +
      "  </div>" +
      "</div>";

    placeBeforeFooter(sec, mainContainer);
    bindAboutInteractiveEffect(sec);
    return sec;
  }

  function normalizeAwarenessSection() {
    var aw = document.getElementById("aletro-awareness-section");
    var mainContainer = document.querySelector("main.workspace-main > .container");
    if (aw) {
      placeBeforeFooter(aw, mainContainer);
    }
  }

  function scrollToPageBottomWithAbout() {
    var sec = ensureAboutSection();
    var endY = Math.max(
      document.documentElement.scrollHeight || 0,
      document.body.scrollHeight || 0
    );
    window.scrollTo({
      top: endY,
      behavior: "smooth"
    });
    if (sec) {
      sec.style.borderColor = "#2DD4BF";
      setTimeout(function () {
        sec.style.borderColor = "#1E293B";
      }, 1200);
    }
  }

  function findNavTargetByText(label, excludeEl) {
    var all = Array.prototype.slice.call(document.querySelectorAll("a, button"));
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (excludeEl && el === excludeEl) continue;
      if ((el.textContent || "").trim() === label && el.offsetHeight > 0) {
        return el;
      }
    }
    return null;
  }

  function setupTopNavUniformity(awarenessBtn, aboutBtn) {
    var howItWorks = findNavTargetByText("How It Works", awarenessBtn);
    if (howItWorks && howItWorks.parentElement) {
      if (awarenessBtn && awarenessBtn.parentElement !== howItWorks.parentElement) {
        howItWorks.parentElement.appendChild(awarenessBtn);
      }
      if (howItWorks.nextSibling !== awarenessBtn) {
        howItWorks.parentElement.insertBefore(awarenessBtn, howItWorks.nextSibling);
      }
      if (aboutBtn) {
        if (aboutBtn.parentElement !== howItWorks.parentElement) {
          howItWorks.parentElement.appendChild(aboutBtn);
        }
        if (awarenessBtn && awarenessBtn.nextSibling !== aboutBtn) {
          howItWorks.parentElement.insertBefore(aboutBtn, awarenessBtn.nextSibling);
        }
      }
    }

    var labels = ["Scanner", "Results", "How It Works", "Awareness", "About Us"];
    var matched = [];
    for (var i = 0; i < labels.length; i++) {
      var lbl = labels[i];
      if (lbl === "Awareness" && awarenessBtn) {
        matched.push(awarenessBtn);
      } else if (lbl === "About Us" && aboutBtn) {
        matched.push(aboutBtn);
      } else {
        var found = findNavTargetByText(lbl, awarenessBtn);
        if (found) matched.push(found);
      }
    }

    navItems = matched;
    for (var j = 0; j < navItems.length; j++) {
      (function (item) {
        item.classList.remove("active", "current", "selected");
        item.style.removeProperty("box-shadow");
        item.classList.add("aletro-top-nav-btn");
        if (item.parentElement) {
          item.parentElement.style.display = "inline-flex";
          item.parentElement.style.alignItems = "center";
          item.parentElement.style.gap = "10px";
          item.parentElement.style.flexWrap = "wrap";
        }
        item.addEventListener("click", function (ev) {
          setActiveNav(item);
          if ((item.textContent || "").trim() === "How It Works") {
            if (ev && ev.preventDefault) ev.preventDefault();
            scrollToHowItWorks();
          }
        });
      })(navItems[j]);
    }

    var scannerItem = null;
    for (var k = 0; k < navItems.length; k++) {
      if ((navItems[k].textContent || "").trim() === "Scanner") {
        scannerItem = navItems[k];
        break;
      }
    }
    if (scannerItem) {
      setActiveNav(scannerItem);
    }
  }

  function highlightText(mod) {
    var out = esc(mod.message);
    for (var i = 0; i < mod.clues.length; i++) {
      var c = esc(mod.clues[i]);
      var idx = out.toLowerCase().indexOf(c.toLowerCase());
      if (idx !== -1) {
        var match = out.slice(idx, idx + c.length);
        var span = '<span data-action="clue" data-clue="' + c + '" style="color:#5EEAD4;border-bottom:1px dashed #2DD4BF;cursor:pointer;">' + match + "</span>";
        out = out.slice(0, idx) + span + out.slice(idx + c.length);
      }
    }
    return out;
  }

  function render() {
    var topBar = document.getElementById("aletro-scenario-tabs");
    var body = document.getElementById("aletro-scenario-body");
    if (!body) return;

    if (mode === "picker" || !selectedId) {
      if (topBar) topBar.innerHTML = "";
      var cards = "";
      for (var i = 0; i < MODULES.length; i++) {
        var m = MODULES[i];
        cards +=
          '<button type="button" data-action="open-mod" data-id="' + m.id + '" style="display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px;border-radius:10px;border:1px solid #1E293B;background:#0B1426;color:#F8FAFC;cursor:pointer;text-align:left;">' +
          '  <span style="font-size:0.95rem;font-weight:700;color:#FFFFFF;">' + esc(m.title) + "</span>" +
          '  <span style="font-size:0.8rem;line-height:1.45;color:#94A3B8;">' + esc(m.desc) + "</span>" +
          "</button>";
      }
      body.innerHTML =
        '<div style="font-size:0.88rem;color:#CBD5E1;margin-bottom:12px;">Select a module to learn how it works and how to stay safe:</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">' + cards + "</div>";
      return;
    }

    var mod = MODULES[0];
    for (var j = 0; j < MODULES.length; j++) {
      if (MODULES[j].id === selectedId) {
        mod = MODULES[j];
        break;
      }
    }

    if (topBar) {
      topBar.innerHTML =
        '<button type="button" data-action="back" style="padding:6px 12px;border-radius:8px;border:1px solid #334155;background:#0F172A;color:#E2E8F0;font-size:0.8rem;font-weight:600;cursor:pointer;"><- Back</button>' +
        '<span style="font-size:0.95rem;font-weight:700;color:#FFFFFF;">' + esc(mod.title) + "</span>";
    }

    var flagsHtml = "";
    for (var f = 0; f < mod.flags.length; f++) {
      flagsHtml += "<li>" + esc(mod.flags[f]) + "</li>";
    }

    var stepsHtml = "";
    for (var s = 0; s < mod.safeSteps.length; s++) {
      stepsHtml += "<li>" + esc(mod.safeSteps[s]) + "</li>";
    }

    body.innerHTML =
      '<div style="font-size:0.78rem;color:#94A3B8;margin-bottom:6px;">From: ' + esc(mod.sender) + "</div>" +
      '<p style="margin:0 0 12px 0;font-size:0.9rem;line-height:1.65;color:#F1F5F9;">"' + highlightText(mod) + '"</p>' +
      '<div id="aletro-interactive-banner" style="display:none;padding:10px 12px;border-radius:8px;font-size:0.82rem;line-height:1.5;margin-bottom:12px;"></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">' +
      '  <button type="button" data-action="safe" style="flex:1;min-width:200px;padding:9px 12px;border-radius:8px;border:1px solid #0D9488;background:#0F292A;color:#CCFBF1;font-size:0.82rem;font-weight:600;cursor:pointer;text-align:left;">' + esc(mod.safeBtn) + "</button>" +
      '  <button type="button" data-action="trap" style="flex:1;min-width:200px;padding:9px 12px;border-radius:8px;border:1px solid #9F1239;background:#2A0A14;color:#FFE4E6;font-size:0.82rem;font-weight:600;cursor:pointer;text-align:left;">' + esc(mod.trapBtn) + "</button>" +
      "</div>" +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">' +
      "  <div>" +
      '    <div style="font-size:0.8rem;font-weight:700;color:#FCA5A5;margin-bottom:4px;">Red Flags</div>' +
      '    <ul style="margin:0;padding-left:16px;font-size:0.8rem;line-height:1.5;color:#CBD5E1;">' + flagsHtml + "</ul>" +
      "  </div>" +
      "  <div>" +
      '    <div style="font-size:0.8rem;font-weight:700;color:#5EEAD4;margin-bottom:4px;">How to Stay Safe</div>' +
      '    <ul style="margin:0;padding-left:16px;font-size:0.8rem;line-height:1.5;color:#CBD5E1;">' + stepsHtml + "</ul>" +
      "  </div>" +
      "</div>";
  }

  function showNote(bg, border, color, html) {
    var b = document.getElementById("aletro-interactive-banner");
    if (!b) return;
    b.style.display = "block";
    b.style.background = bg;
    b.style.border = "1px solid " + border;
    b.style.color = color;
    b.innerHTML = html;
  }

  function restoreScannerActive() {
    for (var i = 0; i < navItems.length; i++) {
      if ((navItems[i].textContent || "").trim() === "Scanner") {
        setActiveNav(navItems[i]);
        return;
      }
    }
  }

  function getModById(id) {
    for (var i = 0; i < MODULES.length; i++) {
      if (MODULES[i].id === id) return MODULES[i];
    }
    return MODULES[0];
  }

  function handleClick(e) {
    var modal = document.getElementById("aletro-awareness-modal");
    if (!modal) return;
    if (e.target === modal) {
      modal.style.display = "none";
      restoreScannerActive();
      return;
    }

    var el = e.target;
    while (el && el !== modal) {
      if (el.id === "aletro-close-awareness") {
        modal.style.display = "none";
        restoreScannerActive();
        return;
      }
      var act = el.getAttribute ? el.getAttribute("data-action") : null;
      if (act === "open-mod") {
        selectedId = el.getAttribute("data-id");
        mode = "module";
        render();
        return;
      }
      if (act === "back") {
        mode = "picker";
        render();
        return;
      }
      if (act === "clue") {
        var cur = getModById(selectedId);
        showNote("#0F292A", "#14B8A6", "#CCFBF1", "<strong>" + esc(el.getAttribute("data-clue")) + ":</strong> " + esc(cur.clueNote));
        return;
      }
      if (act === "safe") {
        var sMod = getModById(selectedId);
        showNote("#062E26", "#10B981", "#ECFDF5", "<strong>Safe move:</strong> " + esc(sMod.safeMsg));
        return;
      }
      if (act === "trap") {
        var tMod = getModById(selectedId);
        showNote("#310A16", "#F43F5E", "#FFE4E6", "<strong>Why it is risky:</strong> " + esc(tMod.trapMsg));
        return;
      }
      el = el.parentElement;
    }
  }

  function init() {
    try { injectNavSyncStyles(); } catch (e1) {}
    try { bindBrandRefresh(); } catch (e1b) {}
    try { enhanceHowItWorksSection(); } catch (e1c) {}
    try { ensureAboutSection(); } catch (e2) {}
    try { normalizeAwarenessSection(); } catch (e2a) {}
    try { hideLegacyHowItWorksAndGaps(); } catch (e2b) {}

    var navBtn = document.getElementById("aletro-nav-awareness-btn");
    if (!navBtn) {
      navBtn = document.createElement("button");
      navBtn.type = "button";
      navBtn.id = "aletro-nav-awareness-btn";
      navBtn.textContent = "Awareness";
    }

    var aboutBtn = document.getElementById("aletro-nav-about-btn");
    if (!aboutBtn) {
      aboutBtn = document.createElement("button");
      aboutBtn.type = "button";
      aboutBtn.id = "aletro-nav-about-btn";
      aboutBtn.textContent = "About Us";
    }

    try {
      var howItWorks = findNavTargetByText("How It Works", navBtn);
      if (howItWorks && howItWorks.parentElement) {
        if (navBtn.parentElement !== howItWorks.parentElement) {
          howItWorks.parentElement.appendChild(navBtn);
        }
        if (howItWorks.nextSibling !== navBtn) {
          howItWorks.parentElement.insertBefore(navBtn, howItWorks.nextSibling);
        }
        if (aboutBtn.parentElement !== howItWorks.parentElement) {
          howItWorks.parentElement.appendChild(aboutBtn);
        }
        if (navBtn.nextSibling !== aboutBtn) {
          howItWorks.parentElement.insertBefore(aboutBtn, navBtn.nextSibling);
        }
      } else if (!navBtn.parentElement) {
        document.body.appendChild(navBtn);
        document.body.appendChild(aboutBtn);
      }
    } catch (e3) {}

    try { setupTopNavUniformity(navBtn, aboutBtn); } catch (e4) {}

    navBtn.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      setActiveNav(navBtn);
      var modal = document.getElementById("aletro-awareness-modal");
      if (modal) {
        mode = "picker";
        modal.style.display = "flex";
        render();
      }
    };

    aboutBtn.onclick = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      setActiveNav(aboutBtn);
      scrollToPageBottomWithAbout();
    };

    var modal = document.getElementById("aletro-awareness-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "aletro-awareness-modal";
      modal.style.cssText =
        "display:none;position:fixed;inset:0;z-index:9999;" +
        "background:rgba(4,9,20,0.78);padding:20px;overflow-y:auto;" +
        "align-items:center;justify-content:center;";

      modal.innerHTML =
        '<div style="width:100%;max-width:700px;background:#091122;color:#F8FAFC;border:1px solid #1E293B;border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,0.6);font-family:inherit;">' +
        '  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">' +
        '    <h2 style="margin:0;font-size:1.1rem;color:#FFFFFF;">Scam Awareness</h2>' +
        '    <button type="button" id="aletro-close-awareness" style="background:#1E293B;color:#F8FAFC;border:1px solid #334155;border-radius:8px;padding:5px 11px;cursor:pointer;font-size:0.8rem;font-weight:600;">Close</button>' +
        '  </div>' +
        '  <div id="aletro-scenario-tabs" style="display:flex;align-items:center;gap:10px;margin-bottom:12px;"></div>' +
        '  <div id="aletro-scenario-body" style="background:#111D35;border:1px solid #1E293B;border-radius:10px;padding:16px;"></div>' +
        '  <div style="margin-top:12px;font-size:0.8rem;color:#94A3B8;">' +
        '    Help: <a href="tel:1930" style="color:#5EEAD4;font-weight:600;">1930</a> / <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:600;">cybercrime.gov.in</a> &amp; <a href="https://sancharsaathi.gov.in/sfc" target="_blank" rel="noopener noreferrer" style="color:#5EEAD4;font-weight:600;">Sanchar Saathi Chakshu</a>.' +
        '  </div>' +
        '</div>';

      document.body.appendChild(modal);
      modal.addEventListener("click", handleClick);
      render();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", function () {
    injectNavSyncStyles();
    normalizeAwarenessSection();
    hideLegacyHowItWorksAndGaps();
  });
  setTimeout(init, 600);
})();(function () {
  var RESULTS_CSS =
    "#results-section.results-card, #results-section {" +
    "  background: linear-gradient(180deg, #0B1528 0%, #081020 100%) !important;" +
    "  color: #E2E8F0 !important;" +
    "  border: 1px solid #1E293B !important;" +
    "  border-radius: 16px !important;" +
    "  padding: 28px 32px !important;" +
    "  box-shadow: 0 18px 40px rgba(2, 8, 23, 0.45) !important;" +
    "}" +
    "#results-section h2, #results-section h3 {" +
    "  color: #F8FAFC !important;" +
    "}" +
    "#results-section .verdict-header," +
    "#results-section [id*='verdict'] {" +
    "  background: rgba(244, 63, 94, 0.12) !important;" +
    "  border: 1px solid rgba(244, 63, 94, 0.42) !important;" +
    "  border-radius: 12px !important;" +
    "  color: #FFE4E6 !important;" +
    "}" +
    "#results-section .verdict-tag," +
    "#results-section [id*='badge'] {" +
    "  background: #E11D48 !important;" +
    "  color: #FFFFFF !important;" +
    "  border: 1px solid #FB7185 !important;" +
    "  border-radius: 8px !important;" +
    "}" +
    "#results-section [id*='score']," +
    "#results-section .score-pill {" +
    "  background: #0F1C34 !important;" +
    "  color: #FDA4AF !important;" +
    "  border: 1px solid rgba(251, 113, 133, 0.45) !important;" +
    "  border-radius: 10px !important;" +
    "}" +
    "#domain-section, .report-block {" +
    "  border-top-color: #1E293B !important;" +
    "}" +
    "#domain-grid .domain-card, .domain-list .domain-card {" +
    "  background: #0E1A30 !important;" +
    "  border: 1px solid #1E293B !important;" +
    "  border-left: 4px solid #F43F5E !important;" +
    "  border-radius: 12px !important;" +
    "  padding: 18px 20px !important;" +
    "  color: #E2E8F0 !important;" +
    "}" +
    "#domain-grid .domain-card.verified, .domain-list .domain-card.verified {" +
    "  border-left-color: #2DD4BF !important;" +
    "}" +
    "#domain-grid .domain-card.warn, .domain-list .domain-card.warn {" +
    "  border-left-color: #F59E0B !important;" +
    "}" +
    "#domain-grid .domain-flag, .domain-list .domain-flag {" +
    "  color: #FDA4AF !important;" +
    "  letter-spacing: 0.05em !important;" +
    "}" +
    "#domain-grid .domain-box, .domain-list .domain-box {" +
    "  background: #070E1C !important;" +
    "  border: 1px solid #24334D !important;" +
    "  border-radius: 10px !important;" +
    "  padding: 12px 14px !important;" +
    "  color: #F8FAFC !important;" +
    "}" +
    "#domain-grid .domain-box-caption, .domain-list .domain-box-caption {" +
    "  color: #94A3B8 !important;" +
    "  letter-spacing: 0.06em !important;" +
    "}" +
    "#domain-grid .domain-box:first-child, .domain-list .domain-box:first-child {" +
    "  border-color: rgba(244, 63, 94, 0.38) !important;" +
    "  color: #FDA4AF !important;" +
    "}" +
    "#domain-grid .domain-box:last-child, .domain-list .domain-box:last-child {" +
    "  border-color: rgba(45, 212, 191, 0.35) !important;" +
    "  color: #5EEAD4 !important;" +
    "}" +
    "#domain-grid .domain-desc, .domain-list .domain-desc," +
    "#results-section p {" +
    "  color: #CBD5E1 !important;" +
    "}" +
    "@media (max-width: 768px) {" +
    "  #results-section.results-card, #results-section { padding: 18px 16px !important; }" +
    "}";

  function applyResultsForensicsTheme() {
    var st = document.getElementById("aletro-results-forensics-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "aletro-results-forensics-style";
    }
    (document.body || document.head).appendChild(st);
    if (st.textContent !== RESULTS_CSS) {
      st.textContent = RESULTS_CSS;
    }

    var res = document.getElementById("results-section");
    if (res) {
      var all = res.querySelectorAll("div, span, p");
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        var inlineBg = (el.style && el.style.backgroundColor) || "";
        if (inlineBg === "#fff" || inlineBg === "#ffffff" || inlineBg === "white" || inlineBg === "rgb(255, 255, 255)") {
          el.style.backgroundColor = "#0F1C34";
          el.style.color = "#F8FAFC";
        }
      }
    }
  }

  function observeResultsChanges() {
    if (window.__ALETRO_RESULTS_OBS__ || typeof MutationObserver === "undefined") return;
    window.__ALETRO_RESULTS_OBS__ = true;
    var target = document.getElementById("results-section") || document.body;
    if (!target) return;
    var obs = new MutationObserver(function () {
      applyResultsForensicsTheme();
    });
    obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyResultsForensicsTheme();
      observeResultsChanges();
    });
  } else {
    applyResultsForensicsTheme();
    observeResultsChanges();
  }
  window.addEventListener("load", function () {
    applyResultsForensicsTheme();
    observeResultsChanges();
  });
  setTimeout(function () {
    applyResultsForensicsTheme();
    observeResultsChanges();
  }, 700);
})();

(function () {
  var FORENSICS_CSS =
    "body #results-section, body #results-section.results-card {" +
    "  background: linear-gradient(180deg, #0B1528 0%, #070E1C 100%) !important;" +
    "  background-color: #091122 !important;" +
    "  color: #E2E8F0 !important;" +
    "  border: 1px solid #1E293B !important;" +
    "  border-radius: 16px !important;" +
    "  padding: 28px 32px !important;" +
    "  box-shadow: 0 18px 40px rgba(2, 8, 23, 0.5) !important;" +
    "}" +
    "body #results-section h2, body #results-section h3, body #results-section h4 {" +
    "  color: #F8FAFC !important;" +
    "}" +
    "body #results-section p, body #results-section li, body #results-section span {" +
    "  color: inherit;" +
    "}" +
    "body #results-section .verdict-header, body #results-section #verdict-banner {" +
    "  background: rgba(225, 29, 72, 0.14) !important;" +
    "  border: 1px solid rgba(251, 113, 133, 0.45) !important;" +
    "  border-radius: 12px !important;" +
    "  color: #FFE4E6 !important;" +
    "}" +
    "body #results-section .verdict-tag, body #results-section #verdict-badge {" +
    "  background: #E11D48 !important;" +
    "  color: #FFFFFF !important;" +
    "  border: 1px solid #FDA4AF !important;" +
    "  border-radius: 8px !important;" +
    "}" +
    "body #results-section #verdict-score, body #results-section .score-pill, body #results-section [class*='score'] {" +
    "  background: #0F1C34 !important;" +
    "  color: #FDA4AF !important;" +
    "  border: 1px solid rgba(251, 113, 133, 0.45) !important;" +
    "  border-radius: 10px !important;" +
    "}" +
    "body #results-section .report-block, body #results-section #domain-section {" +
    "  border-top-color: #1E293B !important;" +
    "}" +
    "body #results-section .domain-card, body #results-section #domain-grid > div {" +
    "  background: #0E1A30 !important;" +
    "  background-color: #0E1A30 !important;" +
    "  border: 1px solid #23324D !important;" +
    "  border-left: 4px solid #F43F5E !important;" +
    "  border-radius: 12px !important;" +
    "  padding: 18px 20px !important;" +
    "  color: #E2E8F0 !important;" +
    "}" +
    "body #results-section .domain-card.verified {" +
    "  border-left-color: #2DD4BF !important;" +
    "}" +
    "body #results-section .domain-card.warn {" +
    "  border-left-color: #F59E0B !important;" +
    "}" +
    "body #results-section .domain-flag {" +
    "  color: #FDA4AF !important;" +
    "}" +
    "body #results-section .domain-box, body #results-section .domain-pair > div {" +
    "  background: #060D1C !important;" +
    "  background-color: #060D1C !important;" +
    "  border: 1px solid #263654 !important;" +
    "  border-radius: 10px !important;" +
    "  padding: 12px 14px !important;" +
    "  color: #F8FAFC !important;" +
    "}" +
    "body #results-section .domain-box-caption {" +
    "  color: #94A3B8 !important;" +
    "}" +
    "body #results-section .domain-desc {" +
    "  color: #CBD5E1 !important;" +
    "}" +
    "@media (max-width: 768px) {" +
    "  body #results-section, body #results-section.results-card { padding: 18px 16px !important; }" +
    "}";

  function scrubLightInlineStyles(root) {
    if (!root) return;
    var nodes = root.querySelectorAll("*");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.style) continue;
      var bg = (el.style.backgroundColor || "").replace(/\s+/g, "").toLowerCase();
      var bgImg = (el.style.background || "").replace(/\s+/g, "").toLowerCase();
      if (bg === "#fff" || bg === "#ffffff" || bg === "white" || bg === "rgb(255,255,255)" || bg === "#f8fafc" || bg === "rgb(248,250,252)") {
        el.style.setProperty("background-color", "#0D192F", "important");
        el.style.setProperty("color", "#F8FAFC", "important");
      }
      if (bgImg.indexOf("#fff") !== -1 || bgImg.indexOf("rgb(255,255,255)") !== -1 || bgImg.indexOf("white") !== -1) {
        el.style.setProperty("background", "#0D192F", "important");
        el.style.setProperty("color", "#F8FAFC", "important");
      }
    }
  }

  function applyResultsForensicsTheme() {
    var st = document.getElementById("aletro-results-forensics-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "aletro-results-forensics-style";
    }
    (document.body || document.head).appendChild(st);
    if (st.textContent !== FORENSICS_CSS) {
      st.textContent = FORENSICS_CSS;
    }
    scrubLightInlineStyles(document.getElementById("results-section"));
  }

  function observeResultsForensics() {
    if (window.__ALETRO_RESULTS_OBS__ || typeof MutationObserver === "undefined") return;
    window.__ALETRO_RESULTS_OBS__ = true;
    var target = document.getElementById("results-section") || document.body;
    if (!target) return;
    var obs = new MutationObserver(function () {
      applyResultsForensicsTheme();
    });
    obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyResultsForensicsTheme();
      observeResultsForensics();
    });
  } else {
    applyResultsForensicsTheme();
    observeResultsForensics();
  }
  window.addEventListener("load", function () {
    applyResultsForensicsTheme();
    observeResultsForensics();
  });
  setInterval(applyResultsForensicsTheme, 1200);
})();
(function () {
  var THEME_CSS =
    ".aletro-legacy-hiw-hidden {" +
    "  display: none !important;" +
    "  height: 0 !important;" +
    "  min-height: 0 !important;" +
    "  margin: 0 !important;" +
    "  padding: 0 !important;" +
    "  border: 0 !important;" +
    "  overflow: hidden !important;" +
    "}" +
    "#results-section.aletro-legacy-hiw-hidden {" +
    "  display: block !important;" +
    "  height: auto !important;" +
    "  min-height: 0 !important;" +
    "  overflow: visible !important;" +
    "}" +
    "body #results-section, body #results-section.results-card {" +
    "  background: linear-gradient(180deg, #0B1528 0%, #070E1C 100%) !important;" +
    "  background-color: #091122 !important;" +
    "  color: #E2E8F0 !important;" +
    "  border: 1px solid #1E293B !important;" +
    "  border-radius: 16px !important;" +
    "  padding: 28px 32px !important;" +
    "  box-shadow: 0 18px 40px rgba(2, 8, 23, 0.5) !important;" +
    "}" +
    "body #results-section h2, body #results-section h3, body #results-section h4 {" +
    "  color: #F8FAFC !important;" +
    "}" +
    "body #results-section .verdict-header, body #results-section #verdict-banner {" +
    "  background: rgba(225, 29, 72, 0.14) !important;" +
    "  border: 1px solid rgba(251, 113, 133, 0.45) !important;" +
    "  border-radius: 12px !important;" +
    "  color: #FFE4E6 !important;" +
    "}" +
    "body #results-section .verdict-tag, body #results-section #verdict-badge {" +
    "  background: #E11D48 !important;" +
    "  color: #FFFFFF !important;" +
    "  border: 1px solid #FDA4AF !important;" +
    "  border-radius: 8px !important;" +
    "}" +
    "body #results-section #score-readout, body #results-section .score-badge {" +
    "  background: #0F1C34 !important;" +
    "  color: #FDA4AF !important;" +
    "  border: 1px solid rgba(251, 113, 133, 0.45) !important;" +
    "  border-radius: 10px !important;" +
    "}" +
    "body #results-section .report-block, body #results-section #domain-section {" +
    "  border-top-color: #1E293B !important;" +
    "}" +
    "body #results-section .domain-card {" +
    "  background: #0E1A30 !important;" +
    "  background-color: #0E1A30 !important;" +
    "  border: 1px solid #23324D !important;" +
    "  border-left: 4px solid #F43F5E !important;" +
    "  border-radius: 12px !important;" +
    "  padding: 18px 20px !important;" +
    "  color: #E2E8F0 !important;" +
    "}" +
    "body #results-section .domain-card.verified {" +
    "  border-left-color: #2DD4BF !important;" +
    "}" +
    "body #results-section .domain-card.warn {" +
    "  border-left-color: #F59E0B !important;" +
    "}" +
    "body #results-section .domain-flag {" +
    "  color: #FDA4AF !important;" +
    "}" +
    "body #results-section .domain-box {" +
    "  background: #060D1C !important;" +
    "  background-color: #060D1C !important;" +
    "  border: 1px solid #263654 !important;" +
    "  border-radius: 10px !important;" +
    "  padding: 12px 14px !important;" +
    "  color: #F8FAFC !important;" +
    "}" +
    "body #results-section .domain-box-caption {" +
    "  color: #94A3B8 !important;" +
    "}" +
    "body #results-section .domain-desc, body #results-section .caution-note {" +
    "  color: #CBD5E1 !important;" +
    "}" +
    "body #results-section .forensic-card {" +
    "  background: #0E1A30 !important;" +
    "  border: 1px solid #1E293B !important;" +
    "  border-radius: 10px !important;" +
    "  color: #E2E8F0 !important;" +
    "}" +
    "body #results-section .forensic-card.flagged {" +
    "  border-left: 3px solid #F43F5E !important;" +
    "}";

  function syncScanResultsVisibilityAndTheme() {
    var st = document.getElementById("aletro-results-forensics-style");
    if (!st) {
      st = document.createElement("style");
      st.id = "aletro-results-forensics-style";
    }
    (document.body || document.head).appendChild(st);
    if (st.textContent !== THEME_CSS) {
      st.textContent = THEME_CSS;
    }

    var res = document.getElementById("results-section");
    if (!res) return;

    var scoreEl = document.getElementById("score-readout");
    var lineListEl = document.getElementById("line-list");
    var domainGridEl = document.getElementById("domain-grid");
    var hasScanOutput =
      (lineListEl && lineListEl.children && lineListEl.children.length > 0) ||
      (domainGridEl && domainGridEl.children && domainGridEl.children.length > 0) ||
      (scoreEl && scoreEl.textContent && scoreEl.textContent.indexOf("0 / 10") === -1 && scoreEl.textContent.trim().length > 0);

    if (hasScanOutput) {
      res.classList.remove("aletro-legacy-hiw-hidden");
      if (res.style.display === "none" || !res.style.display) {
        res.style.display = "block";
      }
    }

    var nodes = res.querySelectorAll("*");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.style) continue;
      var bg = (el.style.backgroundColor || "").replace(/\s+/g, "").toLowerCase();
      if (bg === "#fff" || bg === "#ffffff" || bg === "white" || bg === "rgb(255,255,255)" || bg === "#f8fafc" || bg === "rgb(248,250,252)") {
        el.style.setProperty("background-color", "#0D192F", "important");
        el.style.setProperty("color", "#F8FAFC", "important");
      }
    }
  }

  function wireScanTrigger() {
    var form = document.getElementById("intel-form");
    var scanBtn = document.getElementById("scan-btn");
    if (form && !form.dataset.aletroScanHooked) {
      form.dataset.aletroScanHooked = "1";
      form.addEventListener("submit", function () {
        setTimeout(syncScanResultsVisibilityAndTheme, 30);
        setTimeout(syncScanResultsVisibilityAndTheme, 180);
      });
    }
    if (scanBtn && !scanBtn.dataset.aletroScanBtnHooked) {
      scanBtn.dataset.aletroScanBtnHooked = "1";
      scanBtn.addEventListener("click", function () {
        setTimeout(syncScanResultsVisibilityAndTheme, 30);
        setTimeout(syncScanResultsVisibilityAndTheme, 180);
      });
    }
  }

  function initScanResultsGuard() {
    syncScanResultsVisibilityAndTheme();
    wireScanTrigger();
    if (!window.__ALETRO_SCAN_RES_OBS__ && typeof MutationObserver !== "undefined") {
      window.__ALETRO_SCAN_RES_OBS__ = true;
      var target = document.getElementById("results-section") || document.body;
      if (target) {
        var obs = new MutationObserver(function () {
          syncScanResultsVisibilityAndTheme();
        });
        obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScanResultsGuard);
  } else {
    initScanResultsGuard();
  }
  window.addEventListener("load", function () {
    initScanResultsGuard();
    var res = document.getElementById("results-section");
    if (res) res.classList.remove("aletro-legacy-hiw-hidden");
  });
  setTimeout(initScanResultsGuard, 500);
})();
