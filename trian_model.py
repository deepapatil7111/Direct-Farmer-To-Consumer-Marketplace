def train_price_model():
    global model, crop_encoder, district_encoder, feature_defaults

    if not os.path.exists(DATASET_PATH):
        print("❌ Dataset not found:", DATASET_PATH)
        return False

    print("📂 Loading dataset for Model 1...")
    df = pd.read_csv(DATASET_PATH)

    # CLEAN COLUMN NAMES
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

    # RENAME COLUMNS
    rename_map = {
        "commodity": "crop",
        "crop_name": "crop",
        "district_name": "district",
        "modal_price": "price",
        "price": "price",
        "month": "month",
        "date": "date"
    }

    df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns}, inplace=True)

    # CREATE MONTH COLUMN
    if "month" not in df.columns:
        if "date" in df.columns:
            df["month"] = pd.to_datetime(df["date"], errors="coerce").dt.month
        else:
            df["month"] = 6

    # REQUIRED COLUMNS
    required_cols = ["crop", "district", "price", "month"]

    missing = [c for c in required_cols if c not in df.columns]

    if missing:
        print("❌ Missing columns:", missing)
        return False

    # =========================
    # CLEAN DATASET
    # =========================

    # Remove empty rows
    df = df.dropna()

    # Remove duplicates
    df = df.drop_duplicates()

    # Convert data types
    df["price"] = pd.to_numeric(df["price"], errors="coerce")
    df["month"] = pd.to_numeric(df["month"], errors="coerce")

    # Remove invalid values
    df = df[df["price"] > 0]
    df = df[df["price"] < 100000]

    # Fix crop names
    df["crop"] = (
        df["crop"]
        .astype(str)
        .str.strip()
        .str.title()
    )

    # Fix district names
    df["district"] = (
        df["district"]
        .astype(str)
        .str.strip()
        .str.title()
    )

    # Remove empty rows again
    df = df.dropna(subset=["crop", "district", "price", "month"])

    # =========================
    # ADD EXTRA FEATURES
    # =========================

    extra_features = [
        "temp_mean",
        "rainfall_mm",
        "humidity",
        "price_lag_7d",
        "price_7d_avg",
        "week"
    ]

    for col in extra_features:
        if col not in df.columns:
            df[col] = 0

    # =========================
    # ENCODERS
    # =========================

    crop_encoder = LabelEncoder()
    district_encoder = LabelEncoder()

    df["crop_enc"] = crop_encoder.fit_transform(df["crop"])
    df["district_enc"] = district_encoder.fit_transform(df["district"])

    # =========================
    # FEATURE DEFAULTS
    # =========================

    feature_defaults = {
        "temp_mean": float(df["temp_mean"].mean()),
        "rainfall_mm": float(df["rainfall_mm"].mean()),
        "humidity": float(df["humidity"].mean()),
        "price_lag_7d": float(df["price_lag_7d"].mean()),
        "price_7d_avg": float(df["price_7d_avg"].mean()),
        "week": float(df["week"].mean())
    }

    joblib.dump(feature_defaults, FEATURE_DEFAULTS_PATH)

    # =========================
    # TRAIN FEATURES
    # =========================

    X = df[[
        "crop_enc",
        "district_enc",
        "month",
        "temp_mean",
        "rainfall_mm",
        "humidity",
        "price_lag_7d",
        "price_7d_avg",
        "week"
    ]]

    y = df["price"]

    # =========================
    # TRAIN XGBOOST MODEL
    # =========================

    print("🚀 Training XGBoost Model...")

    model = XGBRegressor(
        n_estimators=500,
        learning_rate=0.05,
        max_depth=10,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42
    )

    model.fit(X, y)

    # =========================
    # SAVE MODEL
    # =========================

    joblib.dump(model, MODEL_PATH)

    joblib.dump({
        "crop": crop_encoder,
        "district": district_encoder
    }, ENCODER_PATH)

    # SAVE CLEAN DATASET
    df.to_csv("clean_dataset.csv", index=False)

    print("✅ Model trained successfully!")
    return True