import tkinter as tk
from tkinter import messagebox, ttk
from scam_checker import analyze_message


SAMPLE_SCAM = (
    "URGENT: Your SBI account will be blocked tonight due to pending KYC.\n"
    "Verify immediately at https://sbi-kyc-update.xyz/login or share OTP."
)

SAMPLE_SAFE = (
    "Your Amazon/BlueDart order #402-881920 is out for delivery today. "
    "Share OTP 4829 with the delivery agent only upon receiving your package."
)

SAMPLE_PARCEL_SCAM = (
    "India Post: Your parcel is on hold due to customs clearance fee.\n"
    "Pay now via http://bit.ly/indiapost-fee or call +919876543210."
)


class ScamVerifierApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Scam & Link Domain Verifier")
        self.root.geometry("760x700")
        self.root.minsize(640, 560)

        # Color Palette
        self.bg_main = "#f1f5f9"
        self.header_bg = "#0f172a"
        self.card_bg = "#ffffff"
        self.border_color = "#cbd5e1"
        self.text_dark = "#0f172a"
        self.text_muted = "#64748b"
        self.accent_blue = "#2563eb"
        self.accent_blue_hover = "#1d4ed8"

        self.root.configure(bg=self.bg_main)
        self._configure_styles()
        self._build_ui()

    def _configure_styles(self):
        style = ttk.Style(self.root)
        style.theme_use("clam")

        style.configure(
            "Danger.Horizontal.TProgressbar",
            troughcolor="#fee2e2",
            background="#dc2626",
            bordercolor="#fecaca",
            thickness=12,
        )
        style.configure(
            "Warn.Horizontal.TProgressbar",
            troughcolor="#fef3c7",
            background="#d97706",
            bordercolor="#fde68a",
            thickness=12,
        )
        style.configure(
            "Safe.Horizontal.TProgressbar",
            troughcolor="#dcfce7",
            background="#16a34a",
            bordercolor="#bbf7d0",
            thickness=12,
        )

    def _build_ui(self):
        # Top Header Banner
        header = tk.Frame(self.root, bg=self.header_bg, padx=22, pady=16)
        header.pack(fill=tk.X)

        tk.Label(
            header,
            text="🛡️ Scam & Link Domain Verifier",
            font=("Segoe UI", 17, "bold"),
            bg=self.header_bg,
            fg="#f8fafc",
        ).pack(anchor="w")

        tk.Label(
            header,
            text="5-pattern text breakdown + offline official domain comparison (never opens links)",
            font=("Segoe UI", 9),
            bg=self.header_bg,
            fg="#94a3b8",
        ).pack(anchor="w", pady=(3, 0))

        # Main Scrollable-Feel Container
        body = tk.Frame(self.root, bg=self.bg_main, padx=18, pady=14)
        body.pack(fill=tk.BOTH, expand=True)

        # Input Card
        input_card = tk.Frame(
            body,
            bg=self.card_bg,
            highlightbackground=self.border_color,
            highlightthickness=1,
            padx=16,
            pady=14,
        )
        input_card.pack(fill=tk.X)

        top_row = tk.Frame(input_card, bg=self.card_bg)
        top_row.pack(fill=tk.X)

        tk.Label(
            top_row,
            text="Sender ID / Phone (optional)",
            font=("Segoe UI", 9, "bold"),
            bg=self.card_bg,
            fg=self.text_dark,
        ).pack(side=tk.LEFT)

        # Quick Sample Buttons
        samples_bar = tk.Frame(top_row, bg=self.card_bg)
        samples_bar.pack(side=tk.RIGHT)

        tk.Label(
            samples_bar,
            text="Try sample:",
            font=("Segoe UI", 8),
            bg=self.card_bg,
            fg=self.text_muted,
        ).pack(side=tk.LEFT, padx=(0, 6))

        self._make_pill_button(samples_bar, "KYC Scam", lambda: self._load_sample(SAMPLE_SCAM, "VM-SBIBNK")).pack(side=tk.LEFT, padx=2)
        self._make_pill_button(samples_bar, "Parcel Scam", lambda: self._load_sample(SAMPLE_PARCEL_SCAM, "+919876543210")).pack(side=tk.LEFT, padx=2)
        self._make_pill_button(samples_bar, "Safe Delivery", lambda: self._load_sample(SAMPLE_SAFE, "AD-BLUDRT")).pack(side=tk.LEFT, padx=2)

        self.sender_entry = tk.Entry(
            input_card,
            font=("Segoe UI", 10),
            bg="#f8fafc",
            fg=self.text_dark,
            relief=tk.SOLID,
            bd=1,
        )
        self.sender_entry.pack(fill=tk.X, pady=(5, 10), ipady=4)

        tk.Label(
            input_card,
            text="Paste Message to Inspect",
            font=("Segoe UI", 9, "bold"),
            bg=self.card_bg,
            fg=self.text_dark,
        ).pack(anchor="w")

        self.message_input = tk.Text(
            input_card,
            height=4,
            font=("Segoe UI", 10),
            bg="#f8fafc",
            fg=self.text_dark,
            relief=tk.SOLID,
            bd=1,
            wrap=tk.WORD,
            padx=8,
            pady=6,
        )
        self.message_input.pack(fill=tk.X, pady=(5, 10))

        # Action Buttons
        action_row = tk.Frame(input_card, bg=self.card_bg)
        action_row.pack(fill=tk.X)

        self.analyze_btn = tk.Button(
            action_row,
            text="🔍 Analyze & Verify Link",
            command=self.on_check,
            font=("Segoe UI", 10, "bold"),
            bg=self.accent_blue,
            fg="#ffffff",
            activebackground=self.accent_blue_hover,
            activeforeground="#ffffff",
            relief=tk.FLAT,
            cursor="hand2",
            padx=16,
            pady=7,
        )
        self.analyze_btn.pack(side=tk.LEFT)

        self.clear_btn = tk.Button(
            action_row,
            text="Clear",
            command=self.on_clear,
            font=("Segoe UI", 10),
            bg="#e2e8f0",
            fg=self.text_dark,
            activebackground="#cbd5e1",
            activeforeground=self.text_dark,
            relief=tk.FLAT,
            cursor="hand2",
            padx=14,
            pady=7,
        )
        self.clear_btn.pack(side=tk.LEFT, padx=(8, 0))

        # Verdict & Risk Meter Card
        verdict_card = tk.Frame(
            body,
            bg=self.card_bg,
            highlightbackground=self.border_color,
            highlightthickness=1,
            padx=16,
            pady=12,
        )
        verdict_card.pack(fill=tk.X, pady=(12, 0))

        verdict_top = tk.Frame(verdict_card, bg=self.card_bg)
        verdict_top.pack(fill=tk.X)

        self.verdict_badge = tk.Label(
            verdict_top,
            text="WAITING FOR INPUT",
            font=("Segoe UI", 11, "bold"),
            bg="#e2e8f0",
            fg="#334155",
            padx=10,
            pady=4,
        )
        self.verdict_badge.pack(side=tk.LEFT)

        self.score_label = tk.Label(
            verdict_top,
            text="Risk Score: 0 / 10+",
            font=("Segoe UI", 10, "bold"),
            bg=self.card_bg,
            fg=self.text_muted,
        )
        self.score_label.pack(side=tk.RIGHT)

        self.risk_meter = ttk.Progressbar(
            verdict_card,
            orient=tk.HORIZONTAL,
            mode="determinate",
            maximum=10,
            value=0,
            style="Safe.Horizontal.TProgressbar",
        )
        self.risk_meter.pack(fill=tk.X, pady=(10, 0))

        # Breakdown & Safe Steps Card
        report_card = tk.Frame(
            body,
            bg=self.card_bg,
            highlightbackground=self.border_color,
            highlightthickness=1,
            padx=16,
            pady=12,
        )
        report_card.pack(fill=tk.BOTH, expand=True, pady=(12, 0))

        tk.Label(
            report_card,
            text="Detailed Inspection Report",
            font=("Segoe UI", 10, "bold"),
            bg=self.card_bg,
            fg=self.text_dark,
        ).pack(anchor="w", pady=(0, 6))

        self.details_box = tk.Text(
            report_card,
            font=("Consolas", 9),
            bg="#f8fafc",
            fg=self.text_dark,
            relief=tk.SOLID,
            bd=1,
            wrap=tk.WORD,
            padx=10,
            pady=8,
            state=tk.DISABLED,
        )
        self.details_box.pack(fill=tk.BOTH, expand=True)

        # Text tag styling inside report box
        self.details_box.tag_configure("heading", font=("Segoe UI", 10, "bold"), foreground="#0f172a", spacing1=6, spacing3=3)
        self.details_box.tag_configure("flag", foreground="#b91c1c", font=("Consolas", 9, "bold"))
        self.details_box.tag_configure("ok", foreground="#15803d", font=("Consolas", 9, "bold"))
        self.details_box.tag_configure("note", foreground="#334155")

    def _make_pill_button(self, parent, text, cmd):
        return tk.Button(
            parent,
            text=text,
            command=cmd,
            font=("Segoe UI", 8, "bold"),
            bg="#eff6ff",
            fg="#1d4ed8",
            activebackground="#dbeafe",
            activeforeground="#1e40af",
            relief=tk.FLAT,
            cursor="hand2",
            padx=8,
            pady=2,
        )

    def _load_sample(self, msg, sender):
        self.sender_entry.delete(0, tk.END)
        self.sender_entry.insert(0, sender)
        self.message_input.delete("1.0", tk.END)
        self.message_input.insert("1.0", msg)
        self.on_check()

    def on_check(self):
        message = self.message_input.get("1.0", tk.END).strip()
        sender = self.sender_entry.get().strip()

        if not message:
            messagebox.showwarning("Empty Input", "Please paste or type a message to inspect.")
            return

        report = analyze_message(message, sender=sender)
        verdict = report["verdict"]
        score = report["score"]

        # Update Badge & Meter
        meter_val = min(score, 10)
        self.risk_meter["value"] = meter_val

        if score >= 5:
            self.verdict_badge.config(text=f"🚨 {verdict.upper()}", bg="#fee2e2", fg="#991b1b")
            self.risk_meter.config(style="Danger.Horizontal.TProgressbar")
            self.score_label.config(text=f"Risk Score: {score} (High)", fg="#b91c1c")
        elif score >= 2:
            self.verdict_badge.config(text=f"⚠️ {verdict.upper()}", bg="#fef3c7", fg="#92400e")
            self.risk_meter.config(style="Warn.Horizontal.TProgressbar")
            self.score_label.config(text=f"Risk Score: {score} (Medium)", fg="#b45309")
        else:
            self.verdict_badge.config(text=f"✅ {verdict.upper()}", bg="#dcfce7", fg="#166534")
            self.risk_meter.config(style="Safe.Horizontal.TProgressbar")
            self.score_label.config(text=f"Risk Score: {score} (Low)", fg="#15803d")

        # Populate Styled Report
        self.details_box.config(state=tk.NORMAL)
        self.details_box.delete("1.0", tk.END)

        if report["link_reports"]:
            self.details_box.insert(tk.END, "LINK & DOMAIN VERIFICATION\n", "heading")
            for lr in report["link_reports"]:
                if lr["status"] == "verified_official":
                    self.details_box.insert(tk.END, "[TRUE LINK] ", "ok")
                else:
                    self.details_box.insert(tk.END, "[WARNING] ", "flag")
                self.details_box.insert(tk.END, f"{lr['detail']}\n", "note")

        self.details_box.insert(tk.END, "LINE-BY-LINE BREAKDOWN\n", "heading")
        for item in report["line_breakdown"]:
            if item["flagged"]:
                self.details_box.insert(tk.END, f"[FLAG] Line {item['line_no']}: ", "flag")
            else:
                self.details_box.insert(tk.END, f"[OK] Line {item['line_no']}: ", "ok")
            self.details_box.insert(tk.END, f"{item['text']}\n", "note")
            for note in item["notes"]:
                self.details_box.insert(tk.END, f"    • {note}\n", "note")

        self.details_box.insert(tk.END, "SAFE NEXT STEPS\n", "heading")
        for step in report["safe_steps"]:
            self.details_box.insert(tk.END, f"• {step}\n", "note")

        self.details_box.config(state=tk.DISABLED)

    def on_clear(self):
        self.sender_entry.delete(0, tk.END)
        self.message_input.delete("1.0", tk.END)
        self.verdict_badge.config(text="WAITING FOR INPUT", bg="#e2e8f0", fg="#334155")
        self.score_label.config(text="Risk Score: 0 / 10+", fg=self.text_muted)
        self.risk_meter.config(style="Safe.Horizontal.TProgressbar", value=0)
        self.details_box.config(state=tk.NORMAL)
        self.details_box.delete("1.0", tk.END)
        self.details_box.config(state=tk.DISABLED)


if __name__ == "__main__":
    root = tk.Tk()
    app = ScamVerifierApp(root)
    root.mainloop()