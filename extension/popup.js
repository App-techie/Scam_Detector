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

  function runLocalFallback(msg, snd) {
    const t = String(msg || "");
    const lower = t.toLowerCase();
    const notes = [];
    let score = 0;

    if (/upi:\/\/[^\s"'<>)]+/i.test(t)) {
      score += 3;
      notes.push("UPI payment link detected — verify payee details before approving (+3)");
    }
    if (/\.(apk|xapk|apks|exe|msi|scr|bat|cmd|zip|rar)\b/i.test(lower)) {
      score += 4;
      notes.push("High-risk executable or archive file link detected — do not install unverified files (+4)");
    }
    if (/\b(otp|pin|cvv|kyc|account\s*blocked|suspended|urgent|immediately|police|cyber\s*cell|digital\s*arrest|anydesk|teamviewer|screen\s*shar(?:e|ing))\b/i.test(lower)) {
      score += 3;
      notes.push("High-pressure urgency, OTP/KYC, authority, or remote-access lure detected (+3)");
    }
    if (/[\u0B80-\u0BFF\u0900-\u097F]/.test(t) && /(கணக்கு|வங்கி|முடக்கப்படும்|ஓடிபி|காவல்துறை|खाता|बैंक|ओटीपी|पुलिस|साइबर)/i.test(t)) {
      score += 2;
      notes.push("Indic script banking/urgency/authority indicator detected (+2)");
    }
    if (notes.length === 0) {
      notes.push("No high-risk pattern matched in quick scan — always verify unexpected requests independently.");
    }

    const capped = Math.min(10, score);
    const verdict = capped >= 5 ? "Definite Scam (High Risk)" : (capped >= 2 ? "Suspicious (Medium Risk)" : "Likely Legitimate (Low Risk)");
    return { score_out_of_10: capped, verdict, notes };
  }

  function evaluate(text, sender) {
    const cleanText = String(text || "").trim();
    const cleanSender = String(sender || "").trim();
    if (!cleanText) return;

    let score = 0;
    let verdict = "Likely Legitimate (Low Risk)";
    const flatNotes = [];

    if (typeof window.analyzeMessage === "function") {
      const rep = window.analyzeMessage(cleanText, cleanSender);
      score = rep.score_out_of_10 ?? rep.score ?? 0;
      verdict = rep.verdict || verdict;
      if (Array.isArray(rep.line_breakdown)) {
        rep.line_breakdown.forEach((b) => {
          (b.notes || []).forEach((n) => flatNotes.push(n));
        });
      }
    }

    if (flatNotes.length === 0) {
      const fb = runLocalFallback(cleanText, cleanSender);
      score = Math.max(score, fb.score_out_of_10);
      verdict = fb.verdict;
      fb.notes.forEach((n) => flatNotes.push(n));
    }

    const uniqueNotes = Array.from(new Set(flatNotes));
    verdictEl.textContent = "Score: " + score + "/10 — " + verdict;
    notesEl.innerHTML = uniqueNotes.map((n) => "<li>" + n.replace(/</g, "&lt;") + "</li>").join("");
    resultBox.style.display = "block";

    lastSummary = [
      "ALETRO Extension Scan",
      "Score: " + score + "/10 (" + verdict + ")",
      "Sender: " + (cleanSender || "N/A"),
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