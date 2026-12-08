(function () {
  const inputEl = document.getElementById("ext-input");
  const senderEl = document.getElementById("ext-sender");
  const scanBtn = document.getElementById("ext-scan-btn");
  const copyBtn = document.getElementById("ext-copy-btn");
  const clearBtn = document.getElementById("ext-clear-btn");
  const resultBox = document.getElementById("ext-result");
  const verdictEl = document.getElementById("ext-verdict");
  const notesEl = document.getElementById("ext-notes");

  let lastSummary = "";

  const officialDomains = [
    "sbi.co.in", "onlinesbi.sbi", "sbicard.com",
    "hdfcbank.com", "icicibank.com", "axisbank.com",
    "npci.org.in", "bhimupi.org.in", "pay.google.com", "phonepe.com", "paytm.com",
    "indiapost.gov.in", "epfindia.gov.in", "incometax.gov.in", "uidai.gov.in", "parivahan.gov.in",
    "sancharsaathi.gov.in", "cybercrime.gov.in"
  ];

  function extractUrlsAndHosts(raw) {
    const cleanMd = String(raw || "").replace(/\]\((https?:\/\/[^\s)]+)\)/gi, " $1 ");
    const urls = cleanMd.match(/(?:https?:\/\/|upi:\/\/|www\.)[^\s"'<>)\]]+/gi) || [];
    const hosts = urls
      .filter((u) => /^https?:\/\//i.test(u) || /^www\./i.test(u))
      .map((u) => u.replace(/^(?:https?:\/\/|www\.)/i, "").split(/[/?#]/)[0].toLowerCase())
      .filter(Boolean);
    return { urls: Array.from(new Set(urls)), hosts: Array.from(new Set(hosts)) };
  }

  function runDetailedScan(msg, snd) {
    const t = String(msg || "");
    const lower = t.toLowerCase();
    const s = String(snd || "").trim();
    const notes = [];
    let score = 0;

    const { urls, hosts } = extractUrlsAndHosts(t);
    if (hosts.length > 0) {
      const nonOfficial = hosts.filter((h) => !officialDomains.some((d) => h === d || h.endsWith("." + d)));
      if (nonOfficial.length > 0) {
        score += 3;
        notes.push("Unverified / lookalike link domain(s) detected (" + nonOfficial.join(", ") + ") — verify against official domain before entering login/KYC info (+3)");
      }
      if (/\.(xyz|top|click|cfd|sbs|icu|tk|ml|ga|cf|gq|zip|mov)\b/i.test(nonOfficial.join(" "))) {
        score += 1;
        notes.push("High-abuse or non-standard TLD spotted in URL (+1)");
      }
    }

    if (/upi:\/\/[^\s"'<>)\]]+/i.test(t)) {
      score += 3;
      notes.push("UPI payment URI detected — verify payee ID/name and never enter a UPI PIN to receive funds (+3)");
    }

    if (/\.(apk|xapk|apks|exe|msi|scr|bat|cmd|zip|rar)\b/i.test(lower)) {
      score += 4;
      notes.push("Executable or package file reference detected — avoid sideloading unverified files (+4)");
    }

    if (/\b(otp|one[\s-]?time password|pin|mpin|cvv|passcode)\b/i.test(lower)) {
      score += 2;
      notes.push("OTP / PIN / credential-sharing prompt detected — banks and agencies never ask you to share OTPs or PINs (+2)");
    }

    if (/\b(suspend(?:ed)?|block(?:ed)?|deactivat(?:ed)?|freeze|urgent(?:ly)?|immediately|within \d+ (?:min|mins|hour|hours)|last warning|final notice)\b/i.test(lower) ||
        /\b(inniki|udane|seekiram|kadasi vaippu|close aagum|block aagum)\b/i.test(lower)) {
      score += 2;
      notes.push("Urgency or account-suspension pressure cue detected (English/Tanglish) (+2)");
    }

    if (/\b(police|cyber\s*cell|cyber\s*crime|cbi|enforcement\s*directorate|customs|parcel|digital\s*arrest|court|warrant|income\s*tax|gst|anydesk|teamviewer|rustdesk|screen\s*shar(?:e|ing))\b/i.test(lower)) {
      score += 3;
      notes.push("Authority impersonation or remote-access / screen-sharing lure detected (+3)");
    }

    if (/[\u0B80-\u0BFF\u0900-\u097F]/.test(t) && /(கணக்கு|வங்கி|முடக்கப்படும்|ஓடிபி|காவல்துறை|खाता|बैंक|ओटीपी|पुलिस|साइबर)/i.test(t)) {
      score += 2;
      notes.push("Indic script (Tamil/Hindi) banking, urgency, or authority keyword detected (+2)");
    }

    if (s && /^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(s.replace(/\s+/g, "")) && /\b(bank|sbi|hdfc|icici|axis|kyc|rbi|uidai|police|cyber|tax)\b/i.test(lower)) {
      score += 2;
      notes.push("Personal mobile number used as sender alongside an institutional/banking claim (+2)");
    }

    if (notes.length === 0) {
      notes.push("No high-risk scam indicators triggered — always verify unexpected links or requests independently.");
    }

    const capped = Math.min(10, score);
    const verdict = capped >= 5 ? "Definite Scam (High Risk)" : (capped >= 2 ? "Suspicious (Medium Risk)" : "Likely Legitimate (Low Risk)");
    return { score_out_of_10: capped, verdict, notes, urls };
  }

  function evaluate(text, sender) {
    const cleanText = String(text || "").trim();
    const cleanSender = String(sender || "").trim();
    if (!cleanText) return;

    const res = runDetailedScan(cleanText, cleanSender);
    const uniqueNotes = Array.from(new Set(res.notes));
    verdictEl.textContent = "Score: " + res.score_out_of_10 + "/10 — " + res.verdict;
    notesEl.innerHTML = uniqueNotes.map((n) => "<li>" + n.replace(/</g, "&lt;") + "</li>").join("");
    resultBox.style.display = "block";

    lastSummary = [
      "ALETRO Extension Scan",
      "Score: " + res.score_out_of_10 + "/10 (" + res.verdict + ")",
      "Sender: " + (cleanSender || "N/A"),
      "URLs/Links: " + (res.urls.length ? res.urls.join(", ") : "None"),
      "Findings: " + uniqueNotes.join(" | "),
      "Excerpt: " + cleanText.slice(0, 220)
    ].join("\n");
  }

  scanBtn.addEventListener("click", () => evaluate(inputEl.value, senderEl.value));

  copyBtn.addEventListener("click", () => {
    if (!lastSummary) evaluate(inputEl.value, senderEl.value);
    if (lastSummary && navigator.clipboard) {
      navigator.clipboard.writeText(lastSummary).catch(() => {});
    }
  });

  clearBtn.addEventListener("click", () => {
    inputEl.value = "";
    senderEl.value = "";
    resultBox.style.display = "none";
    lastSummary = "";
  });

  if (chrome && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(["aletroPendingScan"], (data) => {
      const pending = data && data.aletroPendingScan;
      if (pending && pending.text) {
        inputEl.value = pending.text;
        evaluate(pending.text, "");
        chrome.storage.local.remove("aletroPendingScan");
      }
    });
  }
})();