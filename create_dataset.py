
import pandas as pd
import random
from datetime import datetime, timedelta

# -----------------------------
# SETTINGS
# -----------------------------
crops = [
    "Tomato",
    "Potato",
    "Onion",
    "Rice",
    "Wheat",
    "Carrot",
    "Beans",
    "Cabbage",
    "Brinjal",
    "Chilli"
]

districts = [
    "Bangalore",
    "Mysore",
    "Belgaum",
    "Tumkur",
    "Dharwad",
    "Mandya",
    "Kolar",
    "Bidar"
]

rows = []

# -----------------------------
# CREATE DATASET
# -----------------------------
start_date = datetime(2025, 1, 1)

for i in range(2000):

    crop = random.choice(crops)

    district = random.choice(districts)

    date = start_date + timedelta(days=random.randint(0, 365))

    month = date.month

    # RANDOM FEATURES
    temp_mean = round(random.uniform(20, 38), 2)

    rainfall_mm = round(random.uniform(10, 250), 2)

    humidity = round(random.uniform(40, 95), 2)

    price_lag_7d = round(random.uniform(1000, 6000), 2)

    price_7d_avg = round(random.uniform(1200, 6500), 2)

    week = random.randint(1, 52)

    # PRICE LOGIC
    base_price = random.randint(1000, 5000)

    # Seasonal effect
    if month in [6, 7, 8]:
        base_price += 400

    if rainfall_mm > 180:
        base_price += 300

    if humidity > 80:
        base_price += 200

    price = base_price + random.randint(-300, 300)

    rows.append({
        "crop": crop,
        "district": district,
        "date": date.strftime("%Y-%m-%d"),
        "month": month,
        "temp_mean": temp_mean,
        "rainfall_mm": rainfall_mm,
        "humidity": humidity,
        "price_lag_7d": price_lag_7d,
        "price_7d_avg": price_7d_avg,
        "week": week,
        "price": price
    })

# -----------------------------
# SAVE CSV
# -----------------------------
df = pd.DataFrame(rows)

df.to_csv("karnataka_all_districts_dataset.csv", index=False)

print("✅ Dataset Created Successfully")
print(df.head())