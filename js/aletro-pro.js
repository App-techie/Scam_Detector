(function () {
  if (window.__ALETRO_PRO_MODULE__) return;
  window.__ALETRO_PRO_MODULE__ = true;

  const HISTORY_KEY = "aletro_local_scan_history_v1";

  function parseUpiIntents(text) {
    const raw = String(text || "");
    const uris = raw.match(/upi:\/\/[^\s"'<>)]+/gi) || [];
    const findings = [];
    let extra = 0;

    uris.forEach((uri) => {
      try {
        const qIndex = uri.indexOf("?");
        const params = new URLSearchParams(qIndex >= 0 ? uri.slice(qIndex + 1) : "");
        const pa = (params.get("pa") || "").trim();
        const pn = (params.get("pn") || "").trim();
        const am = (params.get("am") || "").trim();
        const mode = (params.get("mode") || "").trim();
        const details = [];

        if (pa) details.push("VPA/Payee ID: " + pa);
        if (pn) details.push("Payee Name: " + pn);
        if (am) details.push("Amount: " + am);
        if (mode) details.push("Mode: " + mode);

        const isRefundOrRewardLure = /\b(refund|cashback|reward|prize|lottery|kyc|tax|customs|support|helpdesk)\b/i.test(raw + " " + pn + " " + pa);
        if (isRefundOrRewardLure || pa.length > 0) {
          const pts = isRefundOrRewardLure ? 3 : 1;
          extra += pts;
          findings.push("UPI payment intent inspected (" + (details.join(" | ") || "raw UPI URI") + ") — verify payee identity before approving any UPI request (+" + pts + ")");
        }
      } catch (_) {
        extra += 1;
        findings.push("Malformed UPI URI detected — avoid opening unverified payment links (+1)");
      }
    });

    return { extra, notes: findings };
  }

  function detectIndicAndImpersonationLures(text) {
    const raw = String(text || "");
    const lower = raw.toLowerCase();
    const notes = [];
    let extra = 0;

    const tamilHits = [];
    if (/[\u0B80-\u0BFF]/.test(raw)) {
      if (/(கணக்கு|வங்கி|முடக்கப்படும்|நிறுத்தப்படும்|உடனடியாக|ரகசிய\s*எண்|ஓடிபி|பணம்|பரிசு|காவல்துறை|சைபர்|கைது)/i.test(raw)) {
        tamilHits.push("Tamil script urgency/banking/authority alert");
      }
    }

    const hindiHits = [];
    if (/[\u0900-\u097F]/.test(raw)) {
      if (/(खाता|बैंक|बंद|तुरंत|ओटीपी|पिन|रिफंड|लॉटरी|पुलिस|साइबर|कस्टम्स|गिरफ्तारी|नौकरी|लोन)/i.test(raw)) {
        hindiHits.push("Hindi script urgency/banking/authority alert");
      }
    }

    if (tamilHits.length || hindiHits.length) {
      extra += 2;
      notes.push("Indic script scam cue detected (" + tamilHits.concat(hindiHits).join(", ") + ") — verify claims via official apps or helplines (+2)");
    }

    const authorityMatch = raw.match(/\b(police|cyber\s*cell|cyber\s*crime|cbi|enforcement\s*directorate|customs|parcel|digital\s*arrest|court|warrant|income\s*tax|gst\s*notice)\b/gi) || [];
    if (authorityMatch.length > 0) {
      extra += 3;
      notes.push("Authority/agency impersonation signal (" + Array.from(new Set(authorityMatch.map((m) => m.toLowerCase()))).join(", ") + ") — legitimate agencies do not conduct digital arrests or demand urgent transfers over calls/chat (+3)");
    }

    const lureMatch = raw.match(/\b(part[\s-]?time\s*job|work\s*from\s*home|zero\s*cibil|instant\s*loan|registration\s*fee|processing\s*fee|gift\s*card|crypto\s*voucher|usdt)\b/gi) || [];
    if (lureMatch.length > 0) {
      extra += 2;
      notes.push("Job/loan/upfront-fee or voucher lure detected (" + Array.from(new Set(lureMatch.map((m) => m.toLowerCase()))).join(", ") + ") (+2)");
    }

    const fileMatch = raw.match(/(?:https?:\/\/[^\s"'<>)]+|[\w.-]+)\.(apk|xapk|apks|exe|msi|scr|bat|cmd|zip|rar)\b/gi) || [];
    if (fileMatch.length > 0 || /\b(anydesk|teamviewer|rustdesk|share\s*(?:your\s*)?screen|screen\s*shar(?:e|ing))\b/i.test(lower)) {
      extra += 3;
      const label = fileMatch.length > 0 ? fileMatch.join(", ") : "remote-access / screen-sharing prompt";
      notes.push("High-risk executable/package or remote-control prompt (" + label + ") — never sideload unverified files or share screen (+3)");
    }

    return { extra, notes };
  }

  function classifyScamCategory(text) {
    const t = String(text || "").toLowerCase();
    if (/\b(police|cyber\s*cell|cbi|enforcement\s*directorate|customs|parcel|digital\s*arrest|court|warrant|income\s*tax|gst|காவல்துறை|சைபர்|पुलिस|साइबर|कस्टम्स)\b/i.test(t)) return "Authority / Impersonation";
    if (/\b(upi:\/\/|qr|scan|otp|pin|cvv|kyc|bank|account\s*blocked|suspended|refund|खाता|बैंक|कணக்கு|வங்கி)\b/i.test(t)) return "Banking / UPI / KYC Fraud";
    if (/\b(part[\s-]?time|work\s*from\s*home|job|loan|zero\s*cibil|crypto|usdt|investment|profit|नौकरी|लोन)\b/i.test(t)) return "Job / Loan / Investment Lure";
    if (/\b(\.apk|\.exe|\.zip|anydesk|teamviewer|screen\s*shar(?:e|ing)|remote)\b/i.test(t)) return "Malware / Remote Access";
    return "General Suspicious Message / Link";
  }

  function buildIncidentBrief(text, sender, report) {
    const rawText = String(text || "").trim();
    const rawSender = String(sender || "").trim();
    const phones = Array.from(new Set(rawText.match(/(?:\+91[\s-]?)?(?:0\d{2,4}[\s-]?\d{6,8}|[6-9]\d{9}|\b1(?:40|600)\d{6,8}\b)/g) || []));
    const urls = Array.from(new Set(rawText.match(/(?:https?:\/\/|upi:\/\/|www\.)[^\s"'<>)]+/gi) || []));
    const category = classifyScamCategory(rawText + " " + rawSender);
    const score = report && (report.score_out_of_10 ?? report.score) != null ? (report.score_out_of_10 ?? report.score) : "N/A";
    const verdict = (report && report.verdict) || "Evaluated";
    const snippet = rawText.replace(/\s+/g, " ").slice(0, 260);

    const brief = [
      "ALETRO Incident Report (1930 / Sanchar Saathi Chakshu)",
      "Category: " + category,
      "Risk Score: " + score + "/10 (" + verdict + ")",
      "Sender/Header: " + (rawSender || "Not provided"),
      "Numbers Mentioned: " + (phones.length ? phones.join(", ") : "None"),
      "URLs/UPI Links: " + (urls.length ? urls.join(", ") : "None"),
      "Summary: Suspected " + category.toLowerCase() + " message analyzed locally. Excerpt: " + snippet
    ].join("\n");

    return { brief, category, phones, urls };
  }

  function loadHistory() {
    try {
      const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveHistoryEntry(entry) {
    try {
      const current = loadHistory();
      current.unshift(entry);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(current.slice(0, 25)));
    } catch (_) {}
  }

  function ensureProPanel(report, message, sender) {
    const resultsSec = document.getElementById("results-section");
    if (!resultsSec || !report) return;

    let panel = document.getElementById("aletro-pro-workbench");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "aletro-pro-workbench";
      panel.className = "results-card";
      panel.style.marginTop = "16px";
      panel.innerHTML = [
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">',
        '  <h3 style="margin:0;font-size:1rem;">Chakshu / 1930 Incident Brief, Export &amp; Local History</h3>',
        '  <div style="display:flex;flex-wrap:wrap;gap:8px;">',
        '    <button type="button" id="aletro-copy-brief-btn" class="btn-secondary-ghost">Copy Chakshu / 1930 Brief</button>',
        '    <button type="button" id="aletro-export-json-btn" class="btn-secondary-ghost">Export JSON</button>',
        '    <button type="button" id="aletro-clear-history-btn" class="btn-secondary-ghost">Clear History</button>',
        '  </div>',
        '</div>',
        '<textarea id="aletro-incident-brief-box" readonly style="width:100%;min-height:115px;font-size:0.8rem;padding:10px;border-radius:8px;border:1px solid #CBD5E1;background:#F8FAFC;"></textarea>',
        '<div id="aletro-copy-status" style="font-size:0.78rem;color:#059669;min-height:18px;margin-top:4px;"></div>',
        '<div style="margin-top:10px;">',
        '  <div style="font-size:0.82rem;font-weight:700;margin-bottom:6px;">Recent Local Scans (Browser Storage Only)</div>',
        '  <div id="aletro-history-list" style="font-size:0.8rem;color:#4B5B73;"></div>',
        '</div>'
      ].join("");
      resultsSec.appendChild(panel);

      document.getElementById("aletro-copy-brief-btn").addEventListener("click", function () {
        const box = document.getElementById("aletro-incident-brief-box");
        const status = document.getElementById("aletro-copy-status");
        if (!box) return;
        navigator.clipboard?.writeText(box.value).catch(function () {});
        if (status) status.textContent = "Copied incident brief to clipboard.";
      });

      document.getElementById("aletro-export-json-btn").addEventListener("click", function () {
        const payload = {
          exported_at: new Date().toISOString(),
          sender: sender || "",
          report,
          incident_brief: document.getElementById("aletro-incident-brief-box")?.value || ""
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "aletro-forensic-report.json";
        a.click();
        URL.revokeObjectURL(url);
      });

      document.getElementById("aletro-clear-history-btn").addEventListener("click", function () {
        try { localStorage.removeItem(HISTORY_KEY); } catch (_) {}
        renderHistory();
      });
    }

    const { brief, category } = buildIncidentBrief(message, sender, report);
    const box = document.getElementById("aletro-incident-brief-box");
    const status = document.getElementById("aletro-copy-status");
    if (box) box.value = brief;
    if (status) status.textContent = "";

    saveHistoryEntry({
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      category,
      score: report.score_out_of_10 ?? report.score ?? 0,
      verdict: report.verdict || "Evaluated",
      preview: String(message || "").trim().replace(/\s+/g, " ").slice(0, 72)
    });

    renderHistory();
  }

  function renderHistory() {
    const list = document.getElementById("aletro-history-list");
    if (!list) return;
    const items = loadHistory();
    if (!items.length) {
      list.textContent = "No local scan entries stored yet.";
      return;
    }
    list.innerHTML = items.slice(0, 6).map(function (it) {
      return '<div style="padding:4px 0;border-top:1px solid #E2E8F0;">[' + it.time + "] <strong>" + it.score + "/10</strong> — " + it.category + ": " + (it.preview || "(empty)").replace(/</g, "&lt;") + "</div>";
    }).join("");
  }

  if (typeof window.analyzeMessage === "function") {
    const origAnalyze = window.analyzeMessage;
    window.analyzeMessage = function (message, sender) {
      const rep = origAnalyze(message, sender);
      const upi = parseUpiIntents(message || "");
      const extraDetections = detectIndicAndImpersonationLures(message || "");
      const combinedExtra = (upi.extra || 0) + (extraDetections.extra || 0);
      const combinedNotes = (upi.notes || []).concat(extraDetections.notes || []);
      const msgStr = String(message || "");
      function isTrustedGoogleFormLink(lr) {
        if (!lr || typeof lr !== "object") return false;
        const raw = String(lr.url || lr.href || lr.original || lr.host || "").trim();
        let h = String(lr.host || "").toLowerCase().replace(/^www\./, "");
        let p = "";
        try {
          const withProto = /^https?:\/\//i.test(raw) ? raw : ("https://" + raw);
          const u = new URL(withProto);
          h = u.hostname.toLowerCase().replace(/^www\./, "");
          p = u.pathname.toLowerCase();
        } catch (_) {}
        if (h === "forms.gle") return true;
        if (h === "docs.google.com" && (p.startsWith("/forms/") || p.includes("/forms/"))) return true;
        return false;
      }
      const hasUnverifiedLink = Array.isArray(rep && rep.link_reports) && rep.link_reports.some(function (lr) {
        if (isTrustedGoogleFormLink(lr)) return false;
        return lr && lr.status && lr.status !== "verified";
      });
      const hasFinancialLure = /\b(financial|credit|account|profile|eligib\w+|assessment|reconciliation|adjustment|settlement|reimbursement|unclaimed|excess charge|credit note|refund|discrepancy|claim|statement|portfolio|returns|contribution|kyc|verif\w+|confirm your|review the)\b/i.test(msgStr) || /(?:rs\.?|inr|\u20b9)\s*\d[\d,]*/i.test(msgStr);
      const hasSuspiciousHostWord = Array.isArray(rep && rep.link_reports) && rep.link_reports.some(function (lr) {
        if (isTrustedGoogleFormLink(lr)) return false;
        return lr && lr.status !== "verified" && /(settlement|refund|reconcil|claim|verify|kyc|billing|support|portal|update|portfolio|review|statement|invest|wallet|payout|dividend|tax|credit|assessment|account|secure|login|auth)/i.test(String(lr.host || ""));
      });
      let politePhishExtra = 0;
      if (hasUnverifiedLink) {
        politePhishExtra += 2;
        combinedNotes.push("Unverified external link requires caution ? never trusted by default (+2)");
        if (hasFinancialLure) {
          politePhishExtra += 3;
          combinedNotes.push("Account, credit, or financial lure paired with an unverified external link (+3)");
        }
        if (hasSuspiciousHostWord) {
          politePhishExtra += 2;
          combinedNotes.push("Unverified domain uses high-risk financial/portal keywords in hostname (+2)");
        }
      }
      const totalExtra = combinedExtra + politePhishExtra;

      if (totalExtra > 0 && rep && typeof rep === "object") {
        const nextScore = Math.min(10, Number(rep.score_out_of_10 ?? rep.score ?? 0) + totalExtra);
        rep.score = nextScore;
        rep.score_out_of_10 = nextScore;
        if (nextScore >= 5) rep.verdict = "Definite Scam (High Risk)";
        else if (nextScore >= 2) rep.verdict = "Suspicious (Medium Risk)";
        if (Array.isArray(rep.line_breakdown)) {
          rep.line_breakdown.push({
            line_no: rep.line_breakdown.length + 1,
            text: "[UPI URI, Indic Script, Impersonation & Lure Module]",
            flagged: true,
            notes: combinedNotes
          });
        }
      }
      return rep;
    };
  }

  if (typeof window.renderReport === "function") {
    const origRender = window.renderReport;
    window.renderReport = function (report) {
      origRender(report);
      const msgVal = document.getElementById("message-input")?.value || "";
      const sndVal = document.getElementById("sender-input")?.value || "";
      ensureProPanel(report, msgVal, sndVal);
    };
  }
})();