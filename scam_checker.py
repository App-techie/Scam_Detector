import re
from urllib.parse import urlparse


OFFICIAL_DOMAINS = {
    "sbi": ("sbi.co.in", "onlinesbi.sbi", "sbicard.com"),
    "hdfc": ("hdfcbank.com", "hdfc.com"),
    "icici": ("icicibank.com",),
    "axis": ("axisbank.com",),
    "kotak": ("kotak.com", "kotakbank.com"),
    "canara": ("canarabank.com",),
    "pnb": ("pnbindia.in",),
    "bob": ("bankofbaroda.in",),
    "paytm": ("paytm.com",),
    "phonepe": ("phonepe.com",),
    "gpay": ("pay.google.com", "google.com"),
    "npci": ("npci.org.in", "bhimupi.org.in"),
    "upi": ("npci.org.in", "bhimupi.org.in"),
    "irctc": ("irctc.co.in",),
    "uidai": ("uidai.gov.in",),
    "aadhaar": ("uidai.gov.in",),
    "epfo": ("epfindia.gov.in",),
    "income tax": ("incometax.gov.in", "incometaxindia.gov.in"),
    "india post": ("indiapost.gov.in",),
    "speed post": ("indiapost.gov.in",),
    "tneb": ("tnebnet.org", "tangedco.org"),
    "bescom": ("bescom.karnataka.gov.in",),
    "msedcl": ("mahadiscom.in",),
    "parivahan": ("parivahan.gov.in", "echallan.parivahan.gov.in"),
    "challan": ("parivahan.gov.in", "echallan.parivahan.gov.in"),
    "rto": ("parivahan.gov.in",),
    "amazon": ("amazon.in", "amazon.com"),
    "flipkart": ("flipkart.com",),
    "dhl": ("dhl.com",),
    "bluedart": ("bluedart.com",),
}


def _find_urls(text):
    return re.findall(
        r"(?:https?://\S+|www\.\S+|\b[a-zA-Z0-9-]+\.(?:com|in|co\.in|org\.in|gov\.in|nic\.in|sbi|org|net|xyz|top|tk|ml|ga|cf|gq|info|ly|gl|click|live|online)(?:/\S*)?)",
        text,
        flags=re.IGNORECASE,
    )


def _normalize_url(raw_url):
    cleaned = raw_url.rstrip(".,;:!?)\"'")
    if cleaned.lower().startswith(("http://", "https://")):
        return cleaned
    return "http://" + cleaned


def _matches_official_domain(host, allowed_domains):
    for official in allowed_domains:
        if host == official or host.endswith("." + official):
            return True
    return False


def _detect_claimed_brands(text):
    lower = text.lower()
    claimed = []
    for brand in OFFICIAL_DOMAINS:
        if re.search(rf"\b{re.escape(brand)}\b", lower):
            claimed.append(brand)
    return claimed


def verify_link(raw_url, message_brands):
    normalized = _normalize_url(raw_url)
    parsed = urlparse(normalized)
    host = (parsed.hostname or "").lower()

    if not host:
        return {"host": raw_url, "status": "invalid", "points": 2, "detail": f"Malformed URL '{raw_url}' (+2)"}

    shorteners = ("bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "rb.gy", "cutt.ly")
    suspicious_tlds = (".xyz", ".top", ".tk", ".ml", ".ga", ".cf", ".gq", ".click", ".loan", ".work", ".live", ".online")

    matched_brand = None
    for brand, domains in OFFICIAL_DOMAINS.items():
        if _matches_official_domain(host, domains):
            matched_brand = brand
            break

    url_brands = [b for b in OFFICIAL_DOMAINS if b.replace(" ", "") in host.replace("-", "")]
    relevant_brands = list(dict.fromkeys(message_brands + url_brands))

    if any(host == s or host.endswith("." + s) for s in shorteners):
        return {
            "host": host,
            "status": "fake_or_hidden",
            "points": 3,
            "detail": f"Link '{host}' uses a URL shortener to hide the real website (+3)",
        }

    if re.fullmatch(r"\d{1,3}(?:\.\d{1,3}){3}", host):
        return {
            "host": host,
            "status": "fake_or_hidden",
            "points": 4,
            "detail": f"Link '{host}' uses a raw IP address instead of a real website name (+4)",
        }

    if relevant_brands:
        expected_domains = []
        for b in relevant_brands:
            expected_domains.extend(OFFICIAL_DOMAINS[b])
        expected_domains = list(dict.fromkeys(expected_domains))

        if _matches_official_domain(host, expected_domains):
            return {
                "host": host,
                "status": "verified_official",
                "points": 0,
                "detail": f"Verified official link '{host}' (matches trusted domain for {', '.join(relevant_brands).upper()})",
            }
        else:
            extra_tld_note = " and uses a high-risk domain ending" if any(host.endswith(t) for t in suspicious_tlds) else ""
            return {
                "host": host,
                "status": "impersonation",
                "points": 4,
                "detail": (
                    f"FAKE / IMPERSONATION LINK '{host}'{extra_tld_note} — message references "
                    f"{', '.join(relevant_brands).upper()}, whose official website is {', '.join(expected_domains)} (+4)"
                ),
            }

    if matched_brand:
        return {
            "host": host,
            "status": "verified_official",
            "points": 0,
            "detail": f"Verified official link '{host}' ({matched_brand.upper()})",
        }

    if any(host.endswith(t) for t in suspicious_tlds):
        return {
            "host": host,
            "status": "unverified_risky",
            "points": 3,
            "detail": f"Unverified link '{host}' uses a suspicious domain extension (+3)",
        }

    return {
        "host": host,
        "status": "unverified",
        "points": 1,
        "detail": f"Unverified external link '{host}' — not in trusted official directory (+1)",
    }


def analyze_message(message, sender=""):
    lines = message.splitlines() or [message]
    full_lower = message.lower()
    message_brands = _detect_claimed_brands(message)

    is_delivery_otp_context = bool(
        re.search(r"\b(out for delivery|delivery agent|package|parcel|order\s*#?\w+|upon receiving|doorstep)\b", full_lower)
        and re.search(r"\b(upon receiving|after delivery|delivery agent|open box)\b", full_lower)
        and not re.search(r"\b(bank|upi pin|mpin|cvv|kyc|account blocked|suspended|http|https|www\.)\b", full_lower)
    )

    score = 0
    line_breakdown = []
    category_hits = set()
    link_reports = []

    sender_clean = (sender or "").strip()
    if sender_clean:
        is_10_digit = bool(re.fullmatch(r"(?:\+91[\s-]?)?[6-9]\d{9}", sender_clean))
        claims_institution = bool(message_brands) or bool(
            re.search(r"\b(bank|police|cyber|tax|electricity|customs|post|rto|challan)\b", message, flags=re.IGNORECASE)
        )
        if is_10_digit and claims_institution:
            score += 3
            category_hits.add("Sender Consistency")
            line_breakdown.append({
                "line_no": 0,
                "text": f"Sender: {sender_clean}",
                "flagged": True,
                "notes": [f"Personal 10-digit number '{sender_clean}' claims to be an official institution (+3)"],
            })

    for idx, raw_line in enumerate(lines, start=1):
        line_text = raw_line.strip()
        if not line_text:
            continue

        lower_line = line_text.lower()
        line_findings = []
        info_notes = []

        # 1. Intent and emotional triggers (context-aware around 'today')
        strong_pressure = re.findall(
            r"\b(urgent|immediately|tonight|within \d+ hours?|24 hours|last warning|final notice|account (?:will be |is )?(?:blocked|suspended|deactivated|frozen)|legal action|warrant|arrest)\b",
            lower_line,
        )
        threat_today = bool(
            re.search(r"\btoday\b", lower_line)
            and re.search(r"\b(blocked|suspended|deactivated|frozen|expired|overdue|penalty|fine|disconnected|last chance|final)\b", lower_line)
        )

        if strong_pressure or threat_today:
            triggers = list(dict.fromkeys(strong_pressure + (["today (with deadline/threat)"] if threat_today else [])))
            score += 2
            category_hits.add("Intent & Emotional Triggers")
            line_findings.append(f"Urgency/pressure trigger ({', '.join(triggers)}) (+2)")
        elif re.search(r"\btoday\b", lower_line):
            info_notes.append("Mentions 'today' in routine/scheduling context (+0)")

        greed_matches = re.findall(
            r"\b(congratulations|won|winner|prize|lottery|cashback|gift card|free money|part[- ]?time job|earn \d+|daily income|work from home)\b",
            lower_line,
        )
        if greed_matches:
            score += 2
            category_hits.add("Intent & Emotional Triggers")
            line_findings.append(f"Reward/job payout hook ({', '.join(set(greed_matches))}) (+2)")

        authority_matches = re.findall(
            r"\b(police|cyber crime|cbi|customs|income tax|rbi|court|electricity board|tneb|post office|rto|traffic police)\b",
            lower_line,
        )
        if authority_matches:
            score += 1
            category_hits.add("Intent & Emotional Triggers")
            line_findings.append(f"Authority claim ({', '.join(set(authority_matches))}) (+1)")

        # 2. Requested action
        action_matches = re.findall(
            r"\b(share (?:your )?otp|enter otp|send otp|upi pin|mpin|cvv|atm pin|approve (?:collect|request)|install (?:the )?app|\.apk|download app|click (?:the )?(?:link|here)|call (?:this number|now)|pay (?:now|fee|fine|penalty))\b",
            lower_line,
        )
        if action_matches:
            otp_only_in_delivery = (
                is_delivery_otp_context
                and all(m.startswith(("share otp", "share your otp", "send otp", "enter otp")) for m in action_matches)
            )
            if otp_only_in_delivery:
                info_notes.append("Delivery OTP note upon receiving package — verify code matches your official order app (+0)")
            else:
                score += 3
                category_hits.add("Requested Action")
                line_findings.append(f"High-risk requested action ({', '.join(set(action_matches))}) (+3)")

        if re.search(r"\.apk\b", lower_line):
            score += 2
            category_hits.add("Requested Action")
            line_findings.append("Direct Android .apk installer reference (+2)")

        # 3. Link and domain verification
        urls = _find_urls(line_text)
        for u in urls:
            link_res = verify_link(u, message_brands)
            link_reports.append(link_res)
            score += link_res["points"]
            if link_res["points"] > 0:
                category_hits.add("Link & Domain Inspection")
                line_findings.append(link_res["detail"])
            else:
                info_notes.append(link_res["detail"])

        # 5. Known scam templates (parcel/customs only flagged when hold/customs/fee/link is present)
        if re.search(r"\b(kyc|re-?kyc|update kyc|pan card|aadhaar)\b", lower_line):
            score += 2
            category_hits.add("Known Scam Templates")
            line_findings.append("Fake KYC / identity update template (+2)")

        if re.search(r"\b(electricity|power supply|bill unpaid|disconnected tonight|meter)\b", lower_line):
            score += 2
            category_hits.add("Known Scam Templates")
            line_findings.append("Electricity disconnection threat template (+2)")

        if re.search(r"\b(customs|undelivered|package on hold|parcel on hold|airway bill|clearance fee)\b", lower_line):
            score += 2
            category_hits.add("Known Scam Templates")
            line_findings.append("Courier / customs parcel hold template (+2)")

        if re.search(r"\b(challan|traffic fine|e-?challan|rto violation|vehicle penalty)\b", lower_line):
            score += 2
            category_hits.add("Known Scam Templates")
            line_findings.append("Fake traffic e-challan template (+2)")

        if line_findings:
            line_breakdown.append({
                "line_no": idx,
                "text": line_text,
                "flagged": True,
                "notes": line_findings + info_notes,
            })
        else:
            line_breakdown.append({
                "line_no": idx,
                "text": line_text,
                "flagged": False,
                "notes": info_notes if info_notes else ["No red flags detected on this line."],
            })

    if score >= 5:
        verdict = "Definite Scam (High Risk)"
    elif score >= 2:
        verdict = "Suspicious (Medium Risk)"
    else:
        verdict = "Likely Legitimate (Low Risk)"

    return {
        "verdict": verdict,
        "score": score,
        "link_reports": link_reports,
        "line_breakdown": line_breakdown,
        "safe_steps": _build_safe_steps(verdict, category_hits, link_reports),
    }


def _build_safe_steps(verdict, category_hits, link_reports):
    steps = [
        "Never open links directly from SMS/WhatsApp—type the official website address yourself or open the official app.",
        "Verify any alert using the customer care number printed on your bank card, bill, or official portal.",
    ]
    if any(r["status"] == "impersonation" for r in link_reports):
        steps.insert(0, "STOP: The link in this message does NOT match the official domain of the brand it claims to be.")
    if "Requested Action" in category_hits:
        steps.append("Never share OTP, UPI PIN, or CVV, and never approve an incoming UPI collect request to receive money.")
    if verdict.startswith("Definite Scam"):
        steps.append("Report scam numbers/links on Chakshu (sancharsaathi.gov.in) or call India's cybercrime helpline 1930.")
    return steps


def main():
    print("Scam & Link Domain Verifier (Offline Text Inspection)")
    print("-" * 56)
    while True:
        sender = input("\nSender ID / Phone (optional): ").strip()
        msg = input("Paste message (or 'exit'): ").strip()
        if msg.lower() == "exit":
            break
        if not msg:
            continue
        report = analyze_message(msg, sender=sender)
        print(f"\nRisk Level: {report['verdict']} (Score: {report['score']})")
        for item in report["line_breakdown"]:
            tag = "FLAG" if item["flagged"] else "OK"
            print(f"  [{tag}] Line {item['line_no']}: {item['text']}")
            for note in item["notes"]:
                print(f"       -> {note}")
        print("\nSafe Next Steps:")
        for s in report["safe_steps"]:
            print(f"  - {s}")


if __name__ == "__main__":
    main()