"""
Generate a sample pitch deck PDF for testing the AI analyzer.

Usage:
    uv run --with fpdf2 python scripts/create_sample_pdf.py

Output:
    hackathon/design/reference/neurotech_pitch_deck.pdf
"""

from fpdf import FPDF
from pathlib import Path


class PitchDeck(FPDF):
    def header(self):
        self.set_font("Helvetica", "B", 18)
        self.set_text_color(99, 102, 241)
        self.cell(0, 12, "NeuroTech AI - Investor Pitch Deck", align="C", new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(99, 102, 241)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(4)

    def slide(self, title: str, body: str):
        self.set_font("Helvetica", "B", 12)
        self.set_text_color(40, 40, 40)
        self.set_fill_color(240, 240, 255)
        self.cell(0, 8, f"  {title}", fill=True, new_x="LMARGIN", new_y="NEXT")
        self.ln(1)
        self.set_font("Helvetica", size=10)
        self.set_text_color(70, 70, 70)
        self.multi_cell(0, 5.5, body)
        self.ln(5)


def create_pdf(output_path: str):
    pdf = PitchDeck(orientation="P", unit="mm", format="A4")
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.set_margins(15, 15, 15)
    pdf.add_page()

    pdf.slide(
        "THE PROBLEM",
        "Brain-computer interface (BCI) technology is revolutionizing healthcare and human-computer "
        "interaction. However, current solutions are prohibitively expensive ($50,000+), require hospital "
        "settings, and take weeks to set up. Over 50 million people globally suffer from neurological "
        "conditions that could benefit from BCIs, but less than 0.1% have access.\n"
        "The gap: no affordable, consumer-grade BCI exists for the mass market."
    )

    pdf.slide(
        "OUR SOLUTION",
        "NeuroTech AI has developed a wireless BCI headset at $2,500 - a 95% cost reduction vs. "
        "current clinical solutions. Our proprietary edge AI processes neural signals in real-time, "
        "eliminating hospital infrastructure requirements. Setup takes 15 minutes.\n"
        "Platform supports 12 therapeutic applications: ADHD management, stroke rehabilitation, "
        "sleep optimization, focus training, and mental health monitoring."
    )

    pdf.slide(
        "MARKET SIZE",
        "Total Addressable Market (TAM): $12.7 billion by 2027 (BCI market, CAGR 16.4%)\n"
        "Serviceable Addressable Market (SAM): $3.2 billion (consumer + clinical)\n"
        "Serviceable Obtainable Market (SOM): $180 million by Year 3\n\n"
        "Key segments:\n"
        "  - ADHD treatment market: $19B globally, 6.1M adults in the US alone\n"
        "  - Stroke rehabilitation: 7.9M new survivors per year worldwide\n"
        "  - Mental wellness apps: $5.6B market, growing 20% YoY\n"
        "  - Corporate wellness: emerging $50B opportunity"
    )

    pdf.slide(
        "BUSINESS MODEL",
        "Hardware: $2,500 device sale (60% gross margin)\n"
        "Software subscription: $49/month per user (85% gross margin)\n"
        "B2B clinical licensing: $500/user/year for hospital deployments\n"
        "Anonymized data insights: pharma research partnerships\n\n"
        "Year 1 target: 800 devices + 2,000 SaaS subscribers = $2.8M ARR\n"
        "Unit economics: CAC $380 | LTV $3,200 | LTV/CAC: 8.4x\n"
        "Payback period: 4.7 months"
    )

    pdf.slide(
        "TRACTION",
        "Current metrics (Month 8 post-launch):\n"
        "  - $847K ARR achieved - 23% month-over-month growth\n"
        "  - 340 active devices deployed across 12 countries\n"
        "  - 2,800 monthly active users on the software platform\n"
        "  - 4.7/5 average user satisfaction score (NPS: 72)\n"
        "  - 31% MoM SaaS subscriber growth\n\n"
        "Enterprise deals:\n"
        "  - Cleveland Clinic: 50-device pilot, $125K contract (signed)\n"
        "  - Pipeline: 3 hospital networks, $2.4M potential contracts\n"
        "  - LOI from Abu Dhabi Health Services (SEHA): 200-device deployment"
    )

    pdf.slide(
        "TEAM",
        "CEO: Dr. Sarah Al-Rashid\n"
        "  PhD Neuroscience, MIT | Former Apple Health AI Team Lead (7 years)\n"
        "  Previous exit: sold NeuroWave to Philips Healthcare for $45M\n\n"
        "CTO: James Chen\n"
        "  MS Electrical Engineering, Stanford | Ex-Neuralink Hardware Engineer (4 years)\n"
        "  15 patents in neural signal processing\n\n"
        "CMO: Priya Sharma\n"
        "  MBA, Harvard Business School | Scaled Headspace from 1M to 65M users\n\n"
        "Chief Medical Officer: Dr. Hassan Al-Malik\n"
        "  Board-certified neurologist | 200+ peer-reviewed publications\n\n"
        "Team: 18 full-time (60% technical) | Advisors: Former FDA commissioner, 2 Nobel laureates"
    )

    pdf.slide(
        "FINANCIAL PROJECTIONS",
        "Year 1: $2.8M ARR | 800 devices | 2K SaaS users | Burn: $380K/month\n"
        "Year 2: $9.6M ARR | 3,200 devices | 12K SaaS users | Break-even Q3 Y2\n"
        "Year 3: $28M ARR | 9,000 devices | 48K SaaS users | $4.2M net profit\n\n"
        "Key assumptions:\n"
        "  - Hardware growth maintained at 20% MoM (conservative vs. current 23%)\n"
        "  - SaaS retention rate: 85% (current: 89%)\n"
        "  - FDA 510(k) clearance by Month 14 (enabling hospital sales)\n"
        "  - Manufacturing cost reduction of 30% by Year 2 (economies of scale)"
    )

    pdf.slide(
        "THE ASK",
        "Raising: $3.5M Seed Round\n"
        "Current status: 60% committed ($2.1M from MENA-focused VCs)\n\n"
        "Use of funds (18-month runway):\n"
        "  40% Engineering: Next-gen 32-electrode headset development\n"
        "  25% Sales & Marketing: US and GCC market expansion\n"
        "  20% Regulatory: FDA 510(k) clearance for clinical applications\n"
        "  15% Operations: Manufacturing scale-up and supply chain\n\n"
        "Milestones with this funding:\n"
        "  - FDA clearance (Month 14)\n"
        "  - $12M ARR (Month 18)\n"
        "  - Series A raise of $15M at $60M pre-money (Month 20)"
    )

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    pdf.output(output_path)
    print("[OK] PDF created: " + str(output_path))


if __name__ == "__main__":
    import os
    # Resolve path relative to project root
    script_dir  = Path(__file__).parent
    project_root = script_dir.parent.parent
    output_path  = project_root / "hackathon" / "design" / "reference" / "neurotech_pitch_deck.pdf"
    create_pdf(str(output_path))
