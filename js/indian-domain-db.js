(function () {
  "use strict";

  const CSV_FILENAME = "legitimate_indian_websites_200.csv";

  const STATUS_TYPES = {
    VERIFIED: "VERIFIED DOMAIN MATCH",
    NOT_FOUND: "DOMAIN NOT FOUND",
    SUSPICIOUS: "SUSPICIOUS DOMAIN",
    UNAVAILABLE: "DATABASE UNAVAILABLE"
  };

  function stripTrailingDots(val) {
    return String(val || "").trim().replace(/\.+$/, "").toLowerCase();
  }

  function toAsciiPunycode(host) {
    if (!host) return "";
    try {
      const dummy = new URL("https://" + host + "/");
      return stripTrailingDots(dummy.hostname);
    } catch {
      return "";
    }
  }

  function hasConfusableLookalikeChars(host) {
    if (!host) return false;
    if (host.includes("xn--")) return true;
    const confusables = /[а-яА-ЯёЁіІїЇєЄ\u0370-\u03FF\u0500-\u052F\u2C60-\u2C7F\uA720-\uA7FF\u0131\u0237\u0430\u0435\u043E\u0440\u0441\u0443\u0445\u0455\u0456\u0458]/;
    return confusables.test(host);
  }

  function isIpv4Host(host) {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (!m) return false;
    return m.slice(1).every((oct) => {
      const n = Number(oct);
      return Number.isInteger(n) && n >= 0 && n <= 255;
    });
  }

  function isIpv6OrBracketedHost(rawHost) {
    const s = String(rawHost || "").trim();
    return s.startsWith("[") || s.includes(":");
  }

  function extractDomainFromUrl(rawUrl) {
    if (typeof rawUrl !== "string") {
      return { ok: false, reason: "URL must be a non-empty string.", host: "", port: "", protocol: "", hasNonStandardPort: false, isIp: false };
    }
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return { ok: false, reason: "Empty URL provided.", host: "", port: "", protocol: "", hasNonStandardPort: false, isIp: false };
    }
    if (/\s/.test(trimmed)) {
      return { ok: false, reason: "Malformed URL contains whitespace.", host: "", port: "", protocol: "", hasNonStandardPort: false, isIp: false };
    }

    const cleaned = trimmed.replace(/[.,;:!?)"'\]]+$/, "");
    if (!cleaned) {
      return { ok: false, reason: "Malformed URL after trimming punctuation.", host: "", port: "", protocol: "", hasNonStandardPort: false, isIp: false };
    }

    const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(cleaned) ? cleaned : "https://" + cleaned;
    let parsed;
    try {
      parsed = new URL(withScheme);
    } catch {
      return { ok: false, reason: "Invalid URL syntax.", host: "", port: "", protocol: "", hasNonStandardPort: false, isIp: false };
    }

    const protocol = (parsed.protocol || "").toLowerCase();
    if (protocol !== "http:" && protocol !== "https:") {
      return { ok: false, reason: "Unsupported URL scheme (" + protocol + ").", host: "", port: "", protocol, hasNonStandardPort: false, isIp: false };
    }

    const rawHostname = parsed.hostname || "";
    if (!rawHostname) {
      return { ok: false, reason: "Missing hostname in URL.", host: "", port: "", protocol, hasNonStandardPort: false, isIp: false };
    }

    if (isIpv6OrBracketedHost(rawHostname)) {
      return { ok: true, reason: "IPv6/bracketed host detected.", host: stripTrailingDots(rawHostname), port: parsed.port || "", protocol, hasNonStandardPort: Boolean(parsed.port), isIp: true };
    }

    const normalizedHost = toAsciiPunycode(rawHostname);
    if (!normalizedHost) {
      return { ok: false, reason: "Hostname normalization failed.", host: "", port: "", protocol, hasNonStandardPort: false, isIp: false };
    }

    if (isIpv4Host(normalizedHost)) {
      return { ok: true, reason: "IPv4 literal address instead of domain name.", host: normalizedHost, port: parsed.port || "", protocol, hasNonStandardPort: Boolean(parsed.port), isIp: true };
    }

    if (normalizedHost.includes("..")) {
      return { ok: false, reason: "Invalid consecutive dots in domain.", host: normalizedHost, port: parsed.port || "", protocol, hasNonStandardPort: Boolean(parsed.port), isIp: false };
    }

    const labels = normalizedHost.split(".");
    if (labels.length < 2 || labels.some((lbl) => !lbl || lbl.length > 63 || !/^[a-z0-9-]+$/.test(lbl) || lbl.startsWith("-") || lbl.endsWith("-"))) {
      return { ok: false, reason: "Malformed domain label structure.", host: normalizedHost, port: parsed.port || "", protocol, hasNonStandardPort: Boolean(parsed.port), isIp: false };
    }

    const port = parsed.port || "";
    const defaultPort = protocol === "https:" ? "443" : "80";
    const hasNonStandardPort = Boolean(port && port !== defaultPort);

    return {
      ok: true,
      reason: "Valid normalized domain.",
      host: normalizedHost,
      port,
      protocol,
      hasNonStandardPort,
      isIp: false
    };
  }

  function parseCsvRows(csvText) {
    if (typeof csvText !== "string" || !csvText.trim()) {
      return { headers: [], rows: [], error: "CSV content is empty." };
    }

    const rows = [];
    let currentRow = [];
    let currentField = "";
    let inQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
      const ch = csvText[i];
      const next = i + 1 < csvText.length ? csvText[i + 1] : "";

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          currentRow.push(currentField);
          currentField = "";
        } else if (ch === "\r" && next === "\n") {
          currentRow.push(currentField);
          rows.push(currentRow);
          currentRow = [];
          currentField = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          currentRow.push(currentField);
          rows.push(currentRow);
          currentRow = [];
          currentField = "";
        } else {
          currentField += ch;
        }
      }
    }

    if (inQuotes) {
      return { headers: [], rows: [], error: "Malformed CSV: unclosed quote." };
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField);
      rows.push(currentRow);
    }

    const nonEmptyRows = rows.filter((r) => r.some((cell) => String(cell || "").trim() !== ""));
    if (nonEmptyRows.length < 2) {
      return { headers: [], rows: [], error: "CSV missing header or data rows." };
    }

    const headers = nonEmptyRows[0].map((h) => String(h || "").replace(/^\uFEFF/, "").trim());
    const normalizedHeaders = headers.map((h) => h.toLowerCase().replace(/\s+/g, "_"));

    const hasDomainOrUrl = normalizedHeaders.includes("domain") || normalizedHeaders.includes("url");
    if (!hasDomainOrUrl) {
      return { headers, rows: [], error: "CSV missing required domain or url column." };
    }

    const records = [];
    for (let r = 1; r < nonEmptyRows.length; r++) {
      const cells = nonEmptyRows[r];
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[normalizedHeaders[c]] = String(cells[c] !== undefined ? cells[c] : "").trim();
      }
      records.push({ rowNumber: r + 1, raw: obj });
    }

    return { headers: normalizedHeaders, rows: records, error: null };
  }

  function resolveCandidateDomainFromRecord(rec) {
    const d = stripTrailingDots(rec.domain || "");
    if (d) {
      const parsedDom = extractDomainFromUrl("https://" + d);
      if (parsedDom.ok && !parsedDom.isIp) {
        return parsedDom.host;
      }
    }
    if (rec.url) {
      const parsedUrl = extractDomainFromUrl(rec.url);
      if (parsedUrl.ok && !parsedUrl.isIp) {
        return parsedUrl.host;
      }
    }
    return "";
  }

  function isApprovedRecordStatus(statusStr) {
    const s = String(statusStr || "").trim().toLowerCase();
    if (!s) return true;
    if (s.includes("reject") || s.includes("invalid") || s.includes("fake") || s.includes("malicious") || s.includes("unverified")) {
      return false;
    }
    return true;
  }

  function createIndianDomainDatabase(initialRecords) {
    const entriesByDomain = new Map();
    const allEntries = [];
    let state = {
      loaded: false,
      unavailableReason: "Database not loaded yet.",
      totalRows: 0,
      validEntries: 0,
      skippedRows: 0,
      headers: []
    };

    function loadFromCsvText(csvText) {
      entriesByDomain.clear();
      allEntries.length = 0;

      const parsed = parseCsvRows(csvText);
      if (parsed.error) {
        state = {
          loaded: false,
          unavailableReason: parsed.error,
          totalRows: 0,
          validEntries: 0,
          skippedRows: 0,
          headers: parsed.headers
        };
        return Object.assign({}, state);
      }

      let validCount = 0;
      let skippedCount = 0;

      for (const item of parsed.rows) {
        const rec = item.raw;
        const domain = resolveCandidateDomainFromRecord(rec);
        const org = String(rec.organisation || rec.organization || "").trim();
        const cat = String(rec.category || "").trim();

        if (!domain) {
          skippedCount++;
          continue;
        }

        if (!isApprovedRecordStatus(rec.verification_status)) {
          skippedCount++;
          continue;
        }

        const entry = {
          recordId: rec.record_id || String(validCount + 1),
          domain,
          url: rec.url || ("https://" + domain + "/"),
          category: cat || "Unspecified Category",
          organisation: org || "Unspecified Organisation",
          country: rec.country || "India",
          verificationStatus: rec.verification_status || "Listed in Indian Directory",
          verificationBasis: rec.verification_basis || "",
          sourceReference: rec.source_reference || "",
          lastReviewed: rec.last_reviewed || ""
        };

        entriesByDomain.set(domain, entry);
        allEntries.push(entry);
        validCount++;
      }

      if (validCount === 0) {
        state = {
          loaded: false,
          unavailableReason: "No valid domain records found in CSV.",
          totalRows: parsed.rows.length,
          validEntries: 0,
          skippedRows: skippedCount,
          headers: parsed.headers
        };
        return Object.assign({}, state);
      }

      state = {
        loaded: true,
        unavailableReason: "",
        totalRows: parsed.rows.length,
        validEntries: validCount,
        skippedRows: skippedCount,
        headers: parsed.headers
      };
      return Object.assign({}, state);
    }

    function matchExactOrSubdomain(host) {
      if (entriesByDomain.has(host)) {
        return { matchType: "exact", matchedDomain: host, entry: entriesByDomain.get(host) };
      }

      const parts = host.split(".");
      for (let i = 1; i < parts.length - 1; i++) {
        const candidateParent = parts.slice(i).join(".");
        if (entriesByDomain.has(candidateParent)) {
          return {
            matchType: "subdomain",
            matchedDomain: candidateParent,
            entry: entriesByDomain.get(candidateParent)
          };
        }
      }

      return null;
    }

    function inspectLookalikeOrBrandMentions(host) {
      const compactHost = host.replace(/[^a-z0-9]/g, "");
      const hints = [];

      if (hasConfusableLookalikeChars(host)) {
        hints.push("Non-ASCII / IDN homograph characters detected in host");
      }

      for (const entry of allEntries) {
        const rootBase = entry.domain.split(".")[0];
        if (rootBase && rootBase.length >= 3 && host !== entry.domain && !host.endsWith("." + entry.domain)) {
          if (host.includes(rootBase + "-") || host.includes("-" + rootBase) || host.startsWith(rootBase + ".")) {
            hints.push("Host resembles or embeds registered domain '" + entry.domain + "' (" + entry.organisation + ")");
            break;
          }
          const orgTokens = entry.organisation
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, " ")
            .split(/\s+/)
            .filter((t) => t.length >= 4 && !["portal", "india", "bank", "limited", "ltd", "service", "services", "national", "ministry", "department"].includes(t));
          for (const tok of orgTokens) {
            if (compactHost.includes(tok) && !host.endsWith("." + entry.domain)) {
              hints.push("Host contains brand token '" + tok + "' associated with " + entry.organisation + " without matching '" + entry.domain + "'");
              break;
            }
          }
          if (hints.length > 0) break;
        }
      }

      if (hints.length === 0) {
        const lowerHost = host.toLowerCase();
        const bankAndServiceTokens = [
          { token: "onlinesbi", label: "SBI Internet Banking" },
          { token: "sbi", label: "State Bank of India (SBI)" },
          { token: "hdfc", label: "HDFC Bank" },
          { token: "icici", label: "ICICI Bank" },
          { token: "axis", label: "Axis Bank" },
          { token: "kotak", label: "Kotak Mahindra Bank" },
          { token: "pnb", label: "Punjab National Bank (PNB)" },
          { token: "bob", label: "Bank of Baroda (BOB)" },
          { token: "paytm", label: "Paytm" },
          { token: "upi", label: "UPI / Payment Service" },
          { token: "epfo", label: "EPFO" },
          { token: "uidai", label: "UIDAI" },
          { token: "irctc", label: "IRCTC" }
        ];
        for (const item of bankAndServiceTokens) {
          const isMatchedOfficial = allEntries.some(
            (e) => host === e.domain || host.endsWith("." + e.domain)
          );
          if (!isMatchedOfficial && compactHost.includes(item.token)) {
            hints.push("Host contains lookalike/brand token '" + item.token + "' associated with " + item.label + " without matching a verified entry");
            break;
          }
        }
      }
      if (hints.length === 0) {
        const lowerHost = host.toLowerCase();
        if (lowerHost.includes("indiagov") || lowerHost.includes("india-gov") || lowerHost.includes("gov-in")) {
          hints.push("Host resembles Indian government portal domain without matching a verified entry");
        }
      }
      return hints;
    }

    function evaluateUrl(rawUrl, options) {
      const opts = options || {};
      const extracted = extractDomainFromUrl(rawUrl);

      if (!extracted.ok) {
        return {
          status: STATUS_TYPES.SUSPICIOUS,
          databaseMatch: false,
          organisation: "N/A",
          matchedDomain: "N/A",
          submittedHost: extracted.host || String(rawUrl || ""),
          category: "N/A",
          verificationStatus: "Invalid / Malformed URL",
          verificationBasis: "",
          lastReviewed: "",
          riskAssessment: "High / Suspicious",
          explanation: "Rejected malformed or invalid URL (" + extracted.reason + "). Never treat malformed URLs as safe.",
          signalPoints: 2,
          isSubdomainMatch: false,
          hasSuspiciousRedirect: false,
          databaseAvailable: state.loaded
        };
      }

      const host = extracted.host;

      if (extracted.isIp) {
        return {
          status: STATUS_TYPES.SUSPICIOUS,
          databaseMatch: false,
          organisation: "N/A (Raw IP)",
          matchedDomain: "None (IP Literal)",
          submittedHost: host,
          category: "N/A",
          verificationStatus: "Unregistered IP Address",
          verificationBasis: "",
          lastReviewed: "",
          riskAssessment: "High Risk (Raw IP)",
          explanation: "URL uses a raw IP address ('" + host + "') rather than a verified Indian domain name.",
          signalPoints: 4,
          isSubdomainMatch: false,
          hasSuspiciousRedirect: false,
          databaseAvailable: state.loaded
        };
      }

      if (!state.loaded) {
        const lookalikesUnavail = inspectLookalikeOrBrandMentions(host);
        return {
          status: STATUS_TYPES.UNAVAILABLE,
          databaseMatch: false,
          organisation: "Unavailable",
          matchedDomain: "N/A",
          submittedHost: host,
          category: "N/A",
          verificationStatus: state.unavailableReason || "Database Unavailable",
          verificationBasis: "",
          lastReviewed: "",
          riskAssessment: lookalikesUnavail.length > 0 ? "Suspicious (Lookalike Signal)" : "Unknown (Database Offline)",
          explanation: "Legitimate Indian website database is unavailable (" + (state.unavailableReason || "not loaded") + "). Falling back to standard URL and heuristic checks without assuming safety.",
          signalPoints: lookalikesUnavail.length > 0 ? 3 : 0,
          isSubdomainMatch: false,
          hasSuspiciousRedirect: false,
          databaseAvailable: false
        };
      }

      const matchResult = matchExactOrSubdomain(host);
      if (matchResult) {
        const entry = matchResult.entry;
        const isSub = matchResult.matchType === "subdomain";
        const redirectTarget = opts.redirectTarget ? extractDomainFromUrl(opts.redirectTarget) : null;
        let suspiciousRedirect = false;

        if (redirectTarget && redirectTarget.ok && redirectTarget.host) {
          const targetMatch = matchExactOrSubdomain(redirectTarget.host);
          if (!targetMatch || targetMatch.matchedDomain !== entry.domain) {
            suspiciousRedirect = true;
          }
        }

        if (extracted.hasNonStandardPort || suspiciousRedirect) {
          const reasons = [];
          if (suspiciousRedirect) {
            reasons.push("redirects to unrelated/unverified host '" + redirectTarget.host + "'");
          }
          if (extracted.hasNonStandardPort) {
            reasons.push("uses non-standard port :" + extracted.port);
          }
          return {
            status: STATUS_TYPES.SUSPICIOUS,
            databaseMatch: true,
            organisation: entry.organisation,
            matchedDomain: entry.domain,
            submittedHost: host,
            category: entry.category,
            verificationStatus: entry.verificationStatus,
            verificationBasis: entry.verificationBasis,
            lastReviewed: entry.lastReviewed,
            riskAssessment: "Elevated / Suspicious Anomaly",
            explanation: "Domain '" + host + "' matches verified record '" + entry.domain + "' (" + entry.organisation + ", " + entry.category + "), but " + reasons.join(" and ") + ". A directory listing does not guarantee every page or redirect is safe.",
            signalPoints: suspiciousRedirect ? 4 : 2,
            isSubdomainMatch: isSub,
            hasSuspiciousRedirect: suspiciousRedirect,
            databaseAvailable: true
          };
        }

        return {
          status: STATUS_TYPES.VERIFIED,
          databaseMatch: true,
          organisation: entry.organisation,
          matchedDomain: entry.domain,
          submittedHost: host,
          category: entry.category,
          verificationStatus: entry.verificationStatus,
          verificationBasis: entry.verificationBasis,
          lastReviewed: entry.lastReviewed,
          riskAssessment: isSub ? "Positive Reputation Signal (Subdomain — Verify Path & Context)" : "Positive Reputation Signal (Not an Unconditional Safe Guarantee)",
          explanation: (isSub
            ? "Subdomain '" + host + "' belongs to verified directory domain '" + entry.domain + "' (" + entry.organisation + ", " + entry.category + "). "
            : "Exact match for '" + entry.domain + "' (" + entry.organisation + ", " + entry.category + ") in the Indian legitimate websites database. ")
            + "Positive reputation signal only; continue checking message context, redirects, and SSL.",
          signalPoints: 0,
          isSubdomainMatch: isSub,
          hasSuspiciousRedirect: false,
          databaseAvailable: true
        };
      }

      const lookalikes = inspectLookalikeOrBrandMentions(host);
      if (lookalikes.length > 0 || extracted.hasNonStandardPort) {
        const notes = lookalikes.slice();
        if (extracted.hasNonStandardPort) {
          notes.push("Non-standard port :" + extracted.port + " on unverified domain");
        }
        return {
          status: STATUS_TYPES.SUSPICIOUS,
          databaseMatch: false,
          organisation: "Unverified / Potential Impersonation",
          matchedDomain: "None",
          submittedHost: host,
          category: "Unverified",
          verificationStatus: "Not in Legitimate Indian Database",
          verificationBasis: "",
          lastReviewed: "",
          riskAssessment: "Suspicious / High Caution",
          explanation: "Domain '" + host + "' is not in the legitimate Indian websites database and triggered suspicious domain checks: " + notes.join("; ") + ".",
          signalPoints: 4,
          isSubdomainMatch: false,
          hasSuspiciousRedirect: false,
          databaseAvailable: true
        };
      }

      return {
        status: STATUS_TYPES.NOT_FOUND,
        databaseMatch: false,
        organisation: "Not Listed",
        matchedDomain: "None",
        submittedHost: host,
        category: "Unknown / Unlisted",
        verificationStatus: "Absent from Indian Directory",
        verificationBasis: "",
        lastReviewed: "",
        riskAssessment: "Unknown (Continue Standard Risk Assessment)",
        explanation: "Domain '" + host + "' was not found in the legitimate Indian websites database. Absence from the directory does not automatically make a site a scam; rely on full message and link inspection.",
        signalPoints: 1,
        isSubdomainMatch: false,
        hasSuspiciousRedirect: false,
        databaseAvailable: true
      };
    }

    function tryAutoLoadFromBrowser() {
      if (typeof fetch !== "function") return Promise.resolve(state);
      const candidates = [CSV_FILENAME, "./" + CSV_FILENAME, "../" + CSV_FILENAME];
      let chain = Promise.resolve(null);
      candidates.forEach((url) => {
        chain = chain.then((foundText) => {
          if (foundText !== null) return foundText;
          return fetch(url, { cache: "no-store" })
            .then((resp) => (resp && resp.ok ? resp.text() : null))
            .catch(() => null);
        });
      });
      return chain.then((text) => {
        if (typeof text === "string" && text.trim()) {
          return loadFromCsvText(text);
        }
        state.loaded = false;
        state.unavailableReason = "Unable to load " + CSV_FILENAME + " via fetch.";
        return Object.assign({}, state);
      });
    }

    if (typeof initialRecords === "string" && initialRecords.trim()) {
      loadFromCsvText(initialRecords);
    }

    return {
      STATUS_TYPES,
      extractDomainFromUrl,
      parseCsvRows,
      loadFromCsvText,
      evaluateUrl,
      tryAutoLoadFromBrowser,
      getStatus: function () {
        return Object.assign({}, state, { count: allEntries.length });
      },
      getAllDomains: function () {
        return allEntries.map((e) => e.domain);
      }
    };
  }

  const EMBEDDED_INDIAN_CSV = "record_id,url,domain,category,organisation,country,verification_status,verification_basis,source_reference,last_reviewed\n1,https://www.india.gov.in/,india.gov.in,Government,National Portal of India,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n2,https://uidai.gov.in/,uidai.gov.in,Government,UIDAI,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n3,https://www.digilocker.gov.in/,digilocker.gov.in,Government,DigiLocker,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n4,https://www.incometax.gov.in/,incometax.gov.in,Government,Income Tax Department,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n5,https://www.gst.gov.in/,gst.gov.in,Government,GST Portal,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n6,https://www.passportindia.gov.in/,passportindia.gov.in,Government,Passport Seva,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n7,https://www.mha.gov.in/,mha.gov.in,Government,Ministry of Home Affairs,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n8,https://gem.gov.in/,gem.gov.in,Government,Government e-Marketplace,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n9,https://www.epfindia.gov.in/,epfindia.gov.in,Government,EPFO,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n10,https://www.eci.gov.in/,eci.gov.in,Government,Election Commission of India,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n11,https://www.mygov.in/,mygov.in,Government,MyGov India,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n12,https://parivahan.gov.in/,parivahan.gov.in,Government,Parivahan,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n13,https://www.nvsp.in/,nvsp.in,Government,National Voters' Services Portal,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n14,https://www.ncs.gov.in/,ncs.gov.in,Government,National Career Service,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n15,https://www.nationalhealthmission.gov.in/,nationalhealthmission.gov.in,Government,National Health Mission,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n16,https://www.mohfw.gov.in/,mohfw.gov.in,Government,Ministry of Health and Family Welfare,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n17,https://www.education.gov.in/,education.gov.in,Government,Ministry of Education,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n18,https://www.aicte-india.org/,aicte-india.org,Government/Education,AICTE,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n19,https://www.ugc.gov.in/,ugc.gov.in,Government/Education,UGC,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n20,https://nta.ac.in/,nta.ac.in,Government/Education,National Testing Agency,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n21,https://www.cbse.gov.in/,cbse.gov.in,Government/Education,CBSE,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n22,https://swayam.gov.in/,swayam.gov.in,Education,SWAYAM,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n23,https://nptel.ac.in/,nptel.ac.in,Education,NPTEL,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n24,https://scholarships.gov.in/,scholarships.gov.in,Government/Education,National Scholarship Portal,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n25,https://www.nirfindia.org/,nirfindia.org,Education,NIRF,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n26,https://www.ignou.ac.in/,ignou.ac.in,Education,IGNOU,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n27,https://www.iitb.ac.in/,iitb.ac.in,Education,IIT Bombay,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n28,https://www.iitm.ac.in/,iitm.ac.in,Education,IIT Madras,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n29,https://www.iitd.ac.in/,iitd.ac.in,Education,IIT Delhi,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n30,https://www.iisc.ac.in/,iisc.ac.in,Education,IISc Bengaluru,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n31,https://www.bits-pilani.ac.in/,bits-pilani.ac.in,Education,BITS Pilani,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n32,https://www.vit.ac.in/,vit.ac.in,Education,VIT,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n33,https://www.srmist.edu.in/,srmist.edu.in,Education,SRM Institute of Science and Technology,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n34,https://www.annauniv.edu/,annauniv.edu,Education,Anna University,India,Verified,Official institutional domain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n35,https://www.tndte.gov.in/,tndte.gov.in,Government/Education,Tamil Nadu Directorate of Technical Education,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n36,https://www.tn.gov.in/,tn.gov.in,Government,Tamil Nadu Government,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n37,https://www.tnpds.gov.in/,tnpds.gov.in,Government,Tamil Nadu Public Distribution System,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n38,https://www.tnpsc.gov.in/,tnpsc.gov.in,Government,Tamil Nadu Public Service Commission,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n39,https://www.tnpolice.gov.in/,tnpolice.gov.in,Government,Tamil Nadu Police,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n40,https://www.chennai.nic.in/,chennai.nic.in,Government,Chennai District,India,Verified,Official district portal,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n41,https://chennaicorporation.gov.in/,chennaicorporation.gov.in,Government,Greater Chennai Corporation,India,Verified,Official civic portal,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n42,https://www.rbi.org.in/,rbi.org.in,Finance/Regulator,Reserve Bank of India,India,Verified,Official regulator website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n43,https://www.sebi.gov.in/,sebi.gov.in,Finance/Regulator,SEBI,India,Verified,Official regulator website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n44,https://irdai.gov.in/,irdai.gov.in,Finance/Regulator,IRDAI,India,Verified,Official regulator website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n45,https://www.pfrda.org.in/,pfrda.org.in,Finance/Regulator,PFRDA,India,Verified,Official regulator website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n46,https://www.npci.org.in/,npci.org.in,Finance/Payments,NPCI,India,Verified,Official payments network website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n47,https://www.bhimupi.org.in/,bhimupi.org.in,Finance/Payments,BHIM UPI,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n48,https://www.cybercrime.gov.in/,cybercrime.gov.in,Government/Safety,National Cyber Crime Reporting Portal,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n49,https://www.cert-in.org.in/,cert-in.org.in,Government/Safety,CERT-In,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n50,https://sancharsaathi.gov.in/,sancharsaathi.gov.in,Government/Safety,Sanchar Saathi,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n51,https://consumerhelpline.gov.in/,consumerhelpline.gov.in,Government/Consumer,National Consumer Helpline,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n52,https://www.nabard.org/,nabard.org,Finance,NABARD,India,Verified,Official institutional website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n53,https://www.sidbi.in/,sidbi.in,Finance,SIDBI,India,Verified,Official institutional website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n54,https://www.nseindia.com/,nseindia.com,Finance/Markets,National Stock Exchange of India,India,Verified,Official exchange website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n55,https://www.bseindia.com/,bseindia.com,Finance/Markets,BSE,India,Verified,Official exchange website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n56,https://www.msei.in/,msei.in,Finance/Markets,Metropolitan Stock Exchange of India,India,Verified,Official exchange website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n57,https://www.sbi.co.in/,sbi.co.in,Banking,State Bank of India,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n58,https://www.hdfcbank.com/,hdfcbank.com,Banking,HDFC Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n59,https://www.icicibank.com/,icicibank.com,Banking,ICICI Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n60,https://www.axisbank.com/,axisbank.com,Banking,Axis Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n61,https://www.kotak.com/,kotak.com,Banking,Kotak Mahindra Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n62,https://www.bankofbaroda.in/,bankofbaroda.in,Banking,Bank of Baroda,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n63,https://canarabank.com/,canarabank.com,Banking,Canara Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n64,https://pnbindia.in/,pnbindia.in,Banking,Punjab National Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n65,https://www.unionbankofindia.bank.in/,unionbankofindia.bank.in,Banking,Union Bank of India,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n66,https://www.indianbank.in/,indianbank.in,Banking,Indian Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n67,https://www.idfcfirstbank.com/,idfcfirstbank.com,Banking,IDFC FIRST Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n68,https://www.federalbank.co.in/,federalbank.co.in,Banking,Federal Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n69,https://www.indusind.com/,indusind.com,Banking,IndusInd Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n70,https://www.yesbank.in/,yesbank.in,Banking,YES BANK,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n71,https://www.karnatakabank.com/,karnatakabank.com,Banking,Karnataka Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n72,https://www.rblbank.com/,rblbank.com,Banking,RBL Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n73,https://www.bandhanbank.com/,bandhanbank.com,Banking,Bandhan Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n74,https://www.csbbank.com/,csbbank.com,Banking,CSB Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n75,https://www.dhanbank.com/,dhanbank.com,Banking,Dhanlaxmi Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n76,https://www.jkbank.com/,jkbank.com,Banking,Jammu & Kashmir Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n77,https://www.southindianbank.com/,southindianbank.com,Banking,South Indian Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n78,https://www.cityunionbank.com/,cityunionbank.com,Banking,City Union Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n79,https://www.esafbank.com/,esafbank.com,Banking,ESAF Small Finance Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n80,https://www.au.bank.in/,au.bank.in,Banking,AU Small Finance Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n81,https://www.equitasbank.com/,equitasbank.com,Banking,Equitas Small Finance Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n82,https://www.ujjivansfb.in/,ujjivansfb.in,Banking,Ujjivan Small Finance Bank,India,Verified,Official bank website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n83,https://www.paytm.com/,paytm.com,Payments,Paytm,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n84,https://www.phonepe.com/,phonepe.com,Payments,PhonePe,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n85,https://pay.google.com/,pay.google.com,Payments,Google Pay,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n86,https://razorpay.com/,razorpay.com,Payments,Razorpay,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n87,https://cred.club/,cred.club,Payments,CRED,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n88,https://www.amazon.in/,amazon.in,Shopping,Amazon India,India,Verified,Official India storefront,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n89,https://www.flipkart.com/,flipkart.com,Shopping,Flipkart,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n90,https://www.myntra.com/,myntra.com,Shopping,Myntra,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n91,https://www.meesho.com/,meesho.com,Shopping,Meesho,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n92,https://www.nykaa.com/,nykaa.com,Shopping,Nykaa,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n93,https://www.ajio.com/,ajio.com,Shopping,AJIO,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n94,https://www.tatacliq.com/,tatacliq.com,Shopping,Tata CLiQ,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n95,https://www.bigbasket.com/,bigbasket.com,Shopping,BigBasket,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n96,https://www.jiomart.com/,jiomart.com,Shopping,JioMart,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n97,https://www.croma.com/,croma.com,Shopping,Croma,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n98,https://www.reliancedigital.in/,reliancedigital.in,Shopping,Reliance Digital,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n99,https://www.firstcry.com/,firstcry.com,Shopping,FirstCry,India,Verified,Official website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n100,https://www.decathlon.in/,decathlon.in,Shopping,Decathlon India,India,Verified,Official India website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n101,https://www.ikea.com/in/en/,ikea.com,Shopping,IKEA India,India,Verified,Official India website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n102,https://www.licindia.in/,licindia.in,Insurance,Life Insurance Corporation of India,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n103,https://www.policybazaar.com/,policybazaar.com,Insurance/Finance,Policybazaar,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n104,https://www.hdfclife.com/,hdfclife.com,Insurance,HDFC Life,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n105,https://www.iciciprulife.com/,iciciprulife.com,Insurance,ICICI Prudential Life Insurance,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n106,https://www.sbilife.co.in/,sbilife.co.in,Insurance,SBI Life,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n107,https://www.maxlifeinsurance.com/,maxlifeinsurance.com,Insurance,Axis Max Life Insurance,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n108,https://www.newindia.co.in/,newindia.co.in,Insurance,The New India Assurance,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n109,https://www.orientalinsurance.org.in/,orientalinsurance.org.in,Insurance,Oriental Insurance,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n110,https://www.gicre.in/,gicre.in,Insurance,General Insurance Corporation of India,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n111,https://www.careinsurance.com/,careinsurance.com,Insurance,Care Health Insurance,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n112,https://www.starhealth.in/,starhealth.in,Insurance,Star Health Insurance,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n113,https://www.acko.com/,acko.com,Insurance,ACKO,India,Verified,Official insurer website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n114,https://www.irctc.co.in/,irctc.co.in,Travel,IRCTC,India,Verified,Official booking portal,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n115,https://indianrailways.gov.in/,indianrailways.gov.in,Travel,Indian Railways,India,Verified,Official portal,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n116,https://www.goindigo.in/,goindigo.in,Travel,IndiGo,India,Verified,Official airline website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n117,https://www.airindia.com/,airindia.com,Travel,Air India,India,Verified,Official airline website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n118,https://www.akasaair.com/,akasaair.com,Travel,Akasa Air,India,Verified,Official airline website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n119,https://www.makemytrip.com/,makemytrip.com,Travel,MakeMyTrip,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n120,https://www.cleartrip.com/,cleartrip.com,Travel,Cleartrip,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n121,https://www.redbus.in/,redbus.in,Travel, redBus,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n122,https://www.uber.com/in/en/,uber.com,Travel,Uber India,India,Verified,Official India website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n123,https://www.olacabs.com/,olacabs.com,Travel,Ola,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n124,https://www.yatra.com/,yatra.com,Travel,Yatra,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n125,https://www.easemytrip.com/,easemytrip.com,Travel,EaseMyTrip,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n126,https://www.ixigo.com/,ixigo.com,Travel,ixigo,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n127,https://www.air.irctc.co.in/,air.irctc.co.in,Travel,IRCTC Air,India,Verified,Official IRCTC subdomain,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n128,https://www.airvistara.com/,airvistara.com,Travel,Vistara (merged airline; legacy),India,Verified,Do not allowlist without checking current status,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n129,https://www.airtel.in/,airtel.in,Telecom,Airtel,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n130,https://www.jio.com/,jio.com,Telecom,Jio,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n131,https://www.myvi.in/,myvi.in,Telecom,Vi,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n132,https://www.bsnl.co.in/,bsnl.co.in,Telecom,BSNL,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n133,https://www.indiapost.gov.in/,indiapost.gov.in,Government/Postal,India Post,India,Verified,Official portal,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n134,https://www.linkedin.com/,linkedin.com,Employment/Social,LinkedIn,India,Verified,Official global service,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n135,https://internshala.com/,internshala.com,Employment/Education,Internshala,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n136,https://www.naukri.com/,naukri.com,Employment,Naukri.com,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n137,https://www.foundit.in/,foundit.in,Employment,Foundit,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n138,https://www.apna.co/,apna.co,Employment,Apna,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n139,https://www.freshersworld.com/,freshersworld.com,Employment,Freshersworld,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n140,https://www.timesjobs.com/,timesjobs.com,Employment,TimesJobs,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n141,https://www.shine.com/,shine.com,Employment,Shine,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n142,https://www.glassdoor.co.in/,glassdoor.co.in,Employment,Glassdoor India,India,Verified,Official India site,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n143,https://www.indeed.com/,indeed.com,Employment,Indeed,India,Verified,Official global service,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n144,https://www.tcs.com/,tcs.com,Technology/IT,Tata Consultancy Services,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n145,https://www.infosys.com/,infosys.com,Technology/IT,Infosys,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n146,https://www.wipro.com/,wipro.com,Technology/IT,Wipro,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n147,https://www.hcltech.com/,hcltech.com,Technology/IT,HCLTech,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n148,https://www.techmahindra.com/,techmahindra.com,Technology/IT,Tech Mahindra,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n149,https://www.zoho.com/,zoho.com,Technology/IT,Zoho,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n150,https://www.freshworks.com/,freshworks.com,Technology/IT,Freshworks,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n151,https://www.ril.com/,ril.com,Corporate,Reliance Industries,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n152,https://www.tata.com/,tata.com,Corporate,Tata Group,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n153,https://www.mahindra.com/,mahindra.com,Corporate,Mahindra Group,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n154,https://www.adani.com/,adani.com,Corporate,Adani Group,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n155,https://www.hul.co.in/,hul.co.in,Corporate/Consumer,Hindustan Unilever,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n156,https://www.itcportal.com/,itcportal.com,Corporate/Consumer,ITC,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n157,https://www.marutisuzuki.com/,marutisuzuki.com,Automotive,Maruti Suzuki,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n158,https://www.tatamotors.com/,tatamotors.com,Automotive,Tata Motors,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n159,https://www.hyundai.com/in/en,hyundai.com,Automotive,Hyundai India,India,Verified,Official India website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n160,https://www.hondacarindia.com/,hondacarindia.com,Automotive,Honda Cars India,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n161,https://www.tvsmotor.com/,tvsmotor.com,Automotive,TVS Motor,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n162,https://www.heromotocorp.com/,heromotocorp.com,Automotive,Hero MotoCorp,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n163,https://www.bajajauto.com/,bajajauto.com,Automotive,Bajaj Auto,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n164,https://www.royalenfield.com/,royalenfield.com,Automotive,Royal Enfield,India,Verified,Official corporate website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n165,https://www.sonyliv.com/,sonyliv.com,Entertainment,SonyLIV,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n166,https://www.hotstar.com/in,hotstar.com,Entertainment,JioHotstar,India,Verified,Official India service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n167,https://www.zee5.com/,zee5.com,Entertainment,ZEE5,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n168,https://www.primevideo.com/,primevideo.com,Entertainment,Prime Video,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n169,https://www.netflix.com/in/,netflix.com,Entertainment,Netflix India,India,Verified,Official India service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n170,https://www.bookmyshow.com/,bookmyshow.com,Entertainment,BookMyShow,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n171,https://www.pvrcinemas.com/,pvrcinemas.com,Entertainment,PVR INOX,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n172,https://www.indiatoday.in/,indiatoday.in,News/Media,India Today,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n173,https://www.thehindu.com/,thehindu.com,News/Media,The Hindu,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n174,https://indianexpress.com/,indianexpress.com,News/Media,The Indian Express,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n175,https://www.ndtv.com/,ndtv.com,News/Media,NDTV,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n176,https://www.moneycontrol.com/,moneycontrol.com,News/Finance,Moneycontrol,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n177,https://www.business-standard.com/,business-standard.com,News/Finance,Business Standard,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n178,https://www.livemint.com/,livemint.com,News/Finance,Mint,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n179,https://www.deccanherald.com/,deccanherald.com,News/Media,Deccan Herald,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n180,https://www.dinamalar.com/,dinamalar.com,News/Media,Dinamalar,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n181,https://www.dinamani.com/,dinamani.com,News/Media,Dinamani,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n182,https://www.dailythanthi.com/,dailythanthi.com,News/Media,Daily Thanthi,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n183,https://www.thequint.com/,thequint.com,News/Media,The Quint,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n184,https://www.indiatvnews.com/,indiatvnews.com,News/Media,India TV,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n185,https://www.news18.com/,news18.com,News/Media,News18,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n186,https://www.firstpost.com/,firstpost.com,News/Media,Firstpost,India,Verified,Publisher website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n187,https://www.cowin.gov.in/,cowin.gov.in,Government/Health,CoWIN,India,Verified,Official government portal; check current use,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n188,https://www.nhp.gov.in/,nhp.gov.in,Government/Health,National Health Portal,India,Verified,Official portal; domain-level reference,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n189,https://www.esic.gov.in/,esic.gov.in,Government/Health,Employees' State Insurance Corporation,India,Verified,Official portal,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n190,https://www.aiims.edu/,aiims.edu,Healthcare/Education,AIIMS New Delhi,India,Verified,Official institutional website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n191,https://www.apollohospitals.com/,apollohospitals.com,Healthcare,Apollo Hospitals,India,Verified,Official provider website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n192,https://www.fortishealthcare.com/,fortishealthcare.com,Healthcare,Fortis Healthcare,India,Verified,Official provider website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n193,https://www.manipalhospitals.com/,manipalhospitals.com,Healthcare,Manipal Hospitals,India,Verified,Official provider website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n194,https://www.maxhealthcare.in/,maxhealthcare.in,Healthcare,Max Healthcare,India,Verified,Official provider website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n195,https://www.medanta.org/,medanta.org,Healthcare,Medanta,India,Verified,Official provider website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n196,https://www.practo.com/,practo.com,Healthcare,Practo,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n197,https://www.1mg.com/,1mg.com,Healthcare,Tata 1mg,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n198,https://www.netmeds.com/,netmeds.com,Healthcare,Netmeds,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n199,https://pharmeasy.in/,pharmeasy.in,Healthcare,PharmEasy,India,Verified,Official service website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n200,https://www.redcliffelabs.com/,redcliffelabs.com,Healthcare,Redcliffe Labs,India,Verified,Official provider website,Official organisation website; government/bank entries can be cross-checked via IGOD or RBI directory,2026-12-09\n201,https://www.onlinesbi.sbi/,onlinesbi.sbi,Banking,State Bank of India,India,Verified,Official SBI internet banking domain,Manual Allowlist,2026-12-09";
  const globalDb = createIndianDomainDatabase(EMBEDDED_INDIAN_CSV);
  if (typeof window !== "undefined") {
    window.IndianDomainDB = globalDb;
    window.createIndianDomainDatabase = createIndianDomainDatabase;
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        globalDb.tryAutoLoadFromBrowser();
      });
    } else {
      globalDb.tryAutoLoadFromBrowser();
    }
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      STATUS_TYPES,
      extractDomainFromUrl,
      parseCsvRows,
      createIndianDomainDatabase
    };
  }
})();
