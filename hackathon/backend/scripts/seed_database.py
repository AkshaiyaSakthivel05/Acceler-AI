"""Seed database with sample data for demo"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from datetime import datetime, timedelta
import random

from src.core.database import SessionLocal, init_db
from src.models.user import User
from src.models.startup import Startup
from src.models.investor import Investor
from src.models.deal import Deal
from src.models.event import Event


def seed_database():
    """Populate database with sample data"""

    # Initialize database
    init_db()
    db = SessionLocal()

    print("🧹 Clearing existing data...")

    # Clear existing data (in correct order due to foreign keys)
    db.query(Deal).delete()
    db.query(Event).delete()
    db.query(Startup).delete()
    db.query(Investor).delete()
    db.query(User).delete()
    db.commit()

    print("✅ Data cleared!")

    # Sample startup data
    startup_data = [
        {
            "name": "NeuroTech AI",
            "email": "contact@neurotech.ai",
            "description": "AI-powered brain-computer interface for healthcare diagnostics and neural rehabilitation",
            "stage": "Series A",
            "industry": "HealthTech",
            "funding_goal": 5000000,
            "ai_score": 87.5,
        },
        {
            "name": "GreenCharge",
            "email": "team@greencharge.io",
            "description": "Sustainable EV charging infrastructure with integrated solar panels and energy storage",
            "stage": "Seed",
            "industry": "CleanTech",
            "funding_goal": 2000000,
            "ai_score": 82.3,
        },
        {
            "name": "EduLearn Pro",
            "email": "founders@edulearn.com",
            "description": "Personalized AI tutoring platform for K-12 students with adaptive learning algorithms",
            "stage": "Pre-Seed",
            "industry": "EdTech",
            "funding_goal": 1500000,
            "ai_score": 78.9,
        },
        {
            "name": "FinFlow",
            "email": "hello@finflow.co",
            "description": "B2B payment automation and cash flow management platform for SMBs",
            "stage": "Series A",
            "industry": "FinTech",
            "funding_goal": 8000000,
            "ai_score": 91.2,
        },
        {
            "name": "FarmSense",
            "email": "info@farmsense.ag",
            "description": "IoT sensors and AI analytics for precision agriculture and crop optimization",
            "stage": "Seed",
            "industry": "AgriTech",
            "funding_goal": 3000000,
            "ai_score": 76.4,
        },
        {
            "name": "HealthHub",
            "email": "team@healthhub.health",
            "description": "Telemedicine platform connecting patients with specialist doctors in MENA region",
            "stage": "Series B",
            "industry": "HealthTech",
            "funding_goal": 15000000,
            "ai_score": 85.7,
        },
        {
            "name": "LogiChain",
            "email": "contact@logichain.io",
            "description": "Blockchain-based supply chain transparency and tracking solution",
            "stage": "Seed",
            "industry": "Logistics",
            "funding_goal": 2500000,
            "ai_score": 73.1,
        },
        {
            "name": "ArtifyAI",
            "email": "hello@artifyai.com",
            "description": "AI-generated art marketplace for digital creators and NFT enthusiasts",
            "stage": "Pre-Seed",
            "industry": "Creative Tech",
            "funding_goal": 1000000,
            "ai_score": 69.8,
        },
        {
            "name": "SecureVault",
            "email": "team@securevault.io",
            "description": "Enterprise cybersecurity platform with AI-powered threat detection",
            "stage": "Series A",
            "industry": "CyberSecurity",
            "funding_goal": 6000000,
            "ai_score": 88.6,
        },
        {
            "name": "FoodConnect",
            "email": "founders@foodconnect.app",
            "description": "Farm-to-table marketplace connecting local farmers with restaurants",
            "stage": "Seed",
            "industry": "FoodTech",
            "funding_goal": 2200000,
            "ai_score": 81.5,
        },
    ]

    # Sample investor data
    investor_data = [
        {
            "name": "Sarah Chen",
            "email": "sarah@venturecap.vc",
            "firm": "Future Ventures",
            "range": "1M-5M",
            "industries": "HealthTech,AI,BioTech",
        },
        {
            "name": "Michael Rodriguez",
            "email": "michael@techfund.com",
            "firm": "TechFund Capital",
            "range": "2M-10M",
            "industries": "FinTech,SaaS,Enterprise",
        },
        {
            "name": "Aisha Patel",
            "email": "aisha@impact.vc",
            "firm": "Impact Investors",
            "range": "500K-3M",
            "industries": "CleanTech,EdTech,AgriTech",
        },
        {
            "name": "James Wilson",
            "email": "james@angelfund.io",
            "firm": "Angel Syndicate",
            "range": "100K-1M",
            "industries": "All",
        },
        {
            "name": "Emily Zhang",
            "email": "emily@seedcap.vc",
            "firm": "SeedCap Partners",
            "range": "500K-2M",
            "industries": "AI,ML,Data",
        },
    ]

    print("🚀 Creating startups...")
    startups = []
    for data in startup_data:
        user = User(email=data["email"], name=data["name"], role="STARTUP")
        db.add(user)
        db.flush()

        startup = Startup(
            user_id=user.id,
            name=data["name"],
            description=data["description"],
            stage=data["stage"],
            industry=data["industry"],
            funding_goal=data["funding_goal"],
            ai_score=data.get("ai_score"),
        )
        db.add(startup)
        startups.append(startup)

    db.commit()
    print(f"   ✅ Created {len(startups)} startups")

    print("💼 Creating investors...")
    investors = []
    for data in investor_data:
        user = User(email=data["email"], name=data["name"], role="INVESTOR")
        db.add(user)
        db.flush()

        investor = Investor(
            user_id=user.id,
            name=data["name"],
            firm=data["firm"],
            investment_range=data["range"],
            industries=data["industries"],
            total_invested=0,
        )
        db.add(investor)
        investors.append(investor)

    db.commit()
    print(f"   ✅ Created {len(investors)} investors")

    print("💰 Creating deals...")
    deal_statuses = ["PIPELINE", "DUE_DILIGENCE", "MEETING_SCHEDULED", "CLOSED"]
    deals = []

    # Create 18 random deals
    for i in range(18):
        startup = random.choice(startups)
        investor = random.choice(investors)
        status = random.choice(deal_statuses)

        # Amount based on startup funding goal
        amount = startup.funding_goal * random.uniform(0.1, 0.4)

        deal = Deal(
            startup_id=startup.id, investor_id=investor.id, amount=amount, status=status
        )
        db.add(deal)
        deals.append(deal)

        # Update investor total if deal closed
        if status == "CLOSED":
            investor.total_invested += amount

    db.commit()
    print(f"   ✅ Created {len(deals)} deals")

    print("📅 Creating events...")
    event_data = [
        {"title": "Pitch Night: AI Startups", "days_from_now": 7, "attendees": 42},
        {"title": "Investor Roundtable", "days_from_now": 10, "attendees": 15},
        {"title": "Demo Day - Batch 7", "days_from_now": 21, "attendees": 120},
        {"title": "Review NeuroTech pitch deck", "days_from_now": 3, "attendees": 0},
        {"title": "Schedule call with GreenCharge founder", "days_from_now": 5, "attendees": 0},
    ]

    for data in event_data:
        event = Event(
            title=data["title"],
            date=datetime.utcnow() + timedelta(days=data["days_from_now"]),
            attendee_count=data["attendees"],
        )
        db.add(event)

    db.commit()
    print(f"   ✅ Created {len(event_data)} events")

    # Calculate stats
    total_invested = sum([d.amount for d in deals if d.status == "CLOSED"])

    print("\n" + "=" * 60)
    print("📊 DATABASE SEEDED SUCCESSFULLY!")
    print("=" * 60)
    print(f"   Startups: {len(startups)}")
    print(f"   Investors: {len(investors)}")
    print(f"   Deals: {len(deals)}")
    print(f"   Events: {len(event_data)}")
    print(f"   Total Invested: ${total_invested:,.2f}")
    print("=" * 60)
    print("\n✅ Ready for demo!")

    db.close()


if __name__ == "__main__":
    seed_database()
