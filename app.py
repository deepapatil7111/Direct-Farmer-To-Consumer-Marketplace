from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from datetime import timedelta
import os

# ML imports
import pandas as pd
import joblib
from xgboost import XGBRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestRegressor


app = Flask(__name__)

# Allow frontend connection
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ---------------- CONFIG ----------------
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(BASE_DIR, "farmer_market.db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# JWT Config
app.config["JWT_SECRET_KEY"] = "super_secret_key_123456789012345678901234567890"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(days=1)

db = SQLAlchemy(app)
jwt = JWTManager(app)

# ---------------- ML FILE PATHS ----------------
DATASET_PATH = os.path.join(BASE_DIR, "combined_crop_price_with_predictions")

MODEL_PATH = os.path.join(BASE_DIR, "price_model.pkl")
ENCODER_PATH = os.path.join(BASE_DIR, "encoders.pkl")

MODEL2_PATH = os.path.join(BASE_DIR, "price_model_2.pkl")
ENCODER2_PATH = os.path.join(BASE_DIR, "encoders_2.pkl")

DATASET2_PATH = os.path.join(BASE_DIR, "combined_crop_price")

FEATURE_DEFAULTS_PATH = os.path.join(BASE_DIR, "feature_defaults.pkl")

# ---------------- GLOBALS ----------------
model = None
crop_encoder = None
district_encoder = None

model2 = None
crop_encoder2 = None
district_encoder2 = None

feature_defaults = None


# ---------------- DATABASE MODELS ----------------
class User(db.Model):
    __tablename__ = "user"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(15), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # farmer / consumer
    district = db.Column(db.String(100), default="")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "role": self.role,
            "district": self.district
        }


class Product(db.Model):
    __tablename__ = "product"

    id = db.Column(db.Integer, primary_key=True)
    crop = db.Column(db.String(100), nullable=False)
    category = db.Column(db.String(100), default="")
    price = db.Column(db.Float, nullable=False)
    unit = db.Column(db.String(50), nullable=False)
    qty = db.Column(db.Float, nullable=False)
    state = db.Column(db.String(100), default="")
    district = db.Column(db.String(100), default="")
    organic = db.Column(db.Boolean, default=False)
    description = db.Column(db.Text, default="")
    farmer_id = db.Column(db.Integer, db.ForeignKey("user.id"))

    farmer = db.relationship("User", backref="products")

    def to_dict(self):
        return {
            "_id": self.id,
            "crop": self.crop,
            "category": self.category,
            "price": self.price,
            "unit": self.unit,
            "qty": self.qty,
            "state": self.state,
            "district": self.district,
            "organic": self.organic,
            "description": self.description,
            "farmerId": {
                "id": self.farmer.id if self.farmer else None,
                "name": self.farmer.name if self.farmer else "",
                "district": self.farmer.district if self.farmer else ""
            }
        }


class Admin(db.Model):
    __tablename__ = "admin"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)


class AdminPrice(db.Model):
    __tablename__ = "admin_price"

    id = db.Column(db.Integer, primary_key=True)
    crop = db.Column(db.String(100), nullable=False)
    district = db.Column(db.String(100), nullable=False)
    price_per_quintal = db.Column(db.Float, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "crop": self.crop,
            "district": self.district,
            "price_per_quintal": self.price_per_quintal
        }


# ---------------- CREATE TABLES ----------------
with app.app_context():
    db.create_all()

    # default admin
    if not Admin.query.filter_by(email="admin123@gmail.com").first():
        default_admin = Admin(email="admin123@gmail.com", password="Deepu123")
        db.session.add(default_admin)
        db.session.commit()
        print("✅ Default admin created (admin123@gmail.com / Deepu123)")

    # DEBUG: list all admins present in the database
    try:
        admins = Admin.query.all()
        if admins:
            print("🔍 Admins in DB:", [f"{a.email}:{a.password}" for a in admins])
        else:
            print("🔍 No admin records found in DB")
    except Exception as _e:
        print("🔍 Could not read admins from DB:", _e)


# ==========================================================
# MODEL 1 TRAIN (WITH BEST FEATURES + MEAN DEFAULTS)
# ==========================================================
def train_price_model():
    global model, crop_encoder, district_encoder, feature_defaults

    if not os.path.exists(DATASET_PATH):
        print("❌ Dataset not found:", DATASET_PATH)
        return False

    print("📂 Loading dataset for Model 1...")
    df = pd.read_csv(DATASET_PATH)

    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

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

    if "month" not in df.columns:
        if "date" in df.columns:
            df["month"] = pd.to_datetime(df["date"], errors="coerce").dt.month
        else:
            df["month"] = 6

    required_cols = ["crop", "district", "price", "month"]
    missing = [c for c in required_cols if c not in df.columns]

    if missing:
        print("❌ Missing columns in dataset:", missing)
        return False

    df["price"] = pd.to_numeric(df["price"], errors="coerce")
    df["month"] = pd.to_numeric(df["month"], errors="coerce")

    df = df.dropna(subset=["crop", "district", "price", "month"])

    df["crop"] = df["crop"].astype(str).str.strip().str.title()
    df["district"] = df["district"].astype(str).str.strip().str.title()

    # extra best features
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

    # encoders
    crop_encoder = LabelEncoder()
    district_encoder = LabelEncoder()

    df["crop_enc"] = crop_encoder.fit_transform(df["crop"])
    df["district_enc"] = district_encoder.fit_transform(df["district"])

    # mean defaults for prediction
    feature_defaults = {
        "temp_mean": float(df["temp_mean"].mean()),
        "rainfall_mm": float(df["rainfall_mm"].mean()),
        "humidity": float(df["humidity"].mean()),
        "price_lag_7d": float(df["price_lag_7d"].mean()),
        "price_7d_avg": float(df["price_7d_avg"].mean()),
        "week": float(df["week"].mean())
    }

    joblib.dump(feature_defaults, FEATURE_DEFAULTS_PATH)
    print("💾 Feature defaults saved:", FEATURE_DEFAULTS_PATH)

    # training features (9)
    X = df[[
        "crop_enc", "district_enc", "month",
        "temp_mean", "rainfall_mm", "humidity",
        "price_lag_7d", "price_7d_avg", "week"
    ]]
    y = df["price"]

    print("🚀 Training XGBoost Model 1 (9 features)...")
    model = XGBRegressor(
        n_estimators=500,
        learning_rate=0.05,
        max_depth=10,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42
    )
    model.fit(X, y)

    joblib.dump(model, MODEL_PATH)
    joblib.dump({"crop": crop_encoder, "district": district_encoder}, ENCODER_PATH)

    print("✅ Model 1 trained & saved successfully!")
    return True


# ==========================================================
# MODEL 2 TRAIN
# ==========================================================
def train_price_model_2():
    global model2, crop_encoder2, district_encoder2

    if not os.path.exists(DATASET2_PATH):
        print("❌ Dataset not found for Model 2:", DATASET2_PATH)
        return False

    print("📂 Loading dataset for Model 2...")
    df = pd.read_csv(DATASET2_PATH)

    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    rename_map = {
        "commodity": "crop",
        "district": "district",
        "arrival_date": "date"
    }
    df.rename(columns=rename_map, inplace=True)

    if "modal_x0020_price" in df.columns:
        df.rename(columns={"modal_x0020_price": "price"}, inplace=True)

    if "min_x0020_price" in df.columns:
        df.rename(columns={"min_x0020_price": "min_price"}, inplace=True)

    if "max_x0020_price" in df.columns:
        df.rename(columns={"max_x0020_price": "max_price"}, inplace=True)

    required_cols = ["crop", "district", "price"]
    missing = [c for c in required_cols if c not in df.columns]

    if missing:
        print("❌ Missing columns in Model 2 dataset:", missing)
        print("Available columns:", list(df.columns))
        return False

    df["price"] = pd.to_numeric(df["price"], errors="coerce")
    df = df.dropna(subset=["crop", "district", "price"])

    df["crop"] = df["crop"].astype(str).str.strip().str.title()
    df["district"] = df["district"].astype(str).str.strip().str.title()

    crop_encoder2 = LabelEncoder()
    district_encoder2 = LabelEncoder()

    df["crop_enc"] = crop_encoder2.fit_transform(df["crop"])
    df["district_enc"] = district_encoder2.fit_transform(df["district"])

    X = df[["crop_enc", "district_enc"]]
    y = df["price"]

    print("🚀 Training XGBoost Model 2...")
    model2 = XGBRegressor(
    n_estimators=300,
    learning_rate=0.05,
    max_depth=8,
    random_state=42
)
    model2.fit(X, y)

    joblib.dump(model2, MODEL2_PATH)
    joblib.dump({"crop": crop_encoder2, "district": district_encoder2}, ENCODER2_PATH)

    print("✅ Model 2 trained & saved successfully!")
    return True


# ==========================================================
# LOAD MODEL 1 (AUTO RETRAIN IF FEATURE MISMATCH)
# ==========================================================
def load_model_1():
    global model, crop_encoder, district_encoder

    EXPECTED_FEATURES = 9

    if os.path.exists(MODEL_PATH) and os.path.exists(ENCODER_PATH):
        try:
            model = joblib.load(MODEL_PATH)
            enc = joblib.load(ENCODER_PATH)
            crop_encoder = enc["crop"]
            district_encoder = enc["district"]

            if hasattr(model, "n_features_in_") and model.n_features_in_ != EXPECTED_FEATURES:
                print(f"⚠️ Model 1 feature mismatch. Found {model.n_features_in_}, expected {EXPECTED_FEATURES}")
                print("🚀 Retraining Model 1 automatically...")
                return train_price_model()

            print("✅ Model 1 loaded.")
            return True

        except Exception as e:
            print("❌ Error loading Model 1:", e)
            print("🚀 Retraining Model 1 automatically...")
            return train_price_model()

    print("⚠️ Model 1 not found. Training...")
    return train_price_model()


# ==========================================================
# LOAD MODEL 2
# ==========================================================
def load_model_2():
    global model2, crop_encoder2, district_encoder2

    if os.path.exists(MODEL2_PATH) and os.path.exists(ENCODER2_PATH):
        try:
            model2 = joblib.load(MODEL2_PATH)
            enc = joblib.load(ENCODER2_PATH)
            crop_encoder2 = enc["crop"]
            district_encoder2 = enc["district"]
            print("✅ Model 2 loaded.")
            return True
        except Exception as e:
            print("❌ Error loading Model 2:", e)
            print("🚀 Retraining Model 2...")
            return train_price_model_2()

    print("⚠️ Model 2 not found. Training...")
    return train_price_model_2()


# ==========================================================
# ADMIN HELPERS
# ==========================================================
def is_admin_user():
    identity = get_jwt_identity()
    return isinstance(identity, str) and identity.startswith("admin_")


def require_admin():
    if not is_admin_user():
        return jsonify({"message": "Admin access required"}), 403
    return None


# ==========================================================
# LOAD MODELS WHEN APP STARTS
# ==========================================================
load_model_1()
load_model_2()

if os.path.exists(FEATURE_DEFAULTS_PATH):
    feature_defaults = joblib.load(FEATURE_DEFAULTS_PATH)
    print("✅ Feature defaults loaded.")
else:
    feature_defaults = {
        "temp_mean": 0,
        "rainfall_mm": 0,
        "humidity": 0,
        "price_lag_7d": 0,
        "price_7d_avg": 0,
        "week": 0
    }


# ---------------- ROUTES ----------------
@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Backend working 🚀"})


# ---------------- DEBUG (DEV ONLY) ----------------
@app.route("/debug/admins", methods=["GET"])
def debug_admins():
    # Only allow when running in debug mode
    if not app.debug:
        return jsonify({"message": "Debug route disabled"}), 403

    try:
        admins = Admin.query.all()
        return jsonify([{"id": a.id, "email": a.email, "password": a.password} for a in admins])
    except Exception as e:
        return jsonify({"message": "Error reading admins", "error": str(e)}), 500


# ---------------- REGISTER ----------------
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")
    role = data.get("role")
    district = data.get("district", "")

    if not name or not email or not password or not phone or not role:
        return jsonify({"message": "All fields are required"}), 400

    if len(phone) != 10 or not phone.isdigit():
        return jsonify({"message": "Phone number must be exactly 10 digits"}), 400

    existing = User.query.filter_by(email=email).first()
    if existing:
        return jsonify({"message": "Email already registered"}), 400

    new_user = User(
        name=name,
        email=email,
        password=password,
        phone=phone,
        role=role,
        district=district
    )

    db.session.add(new_user)
    db.session.commit()

    token = create_access_token(identity=str(new_user.id))

    return jsonify({
        "message": "Registration Successful",
        "user": new_user.to_dict(),
        "token": token
    })


# ---------------- LOGIN ----------------
@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email and Password required"}), 400

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.password != password:
        return jsonify({"message": "Invalid password"}), 401

    token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Login Successful",
        "user": user.to_dict(),
        "token": token
    })


# ---------------- GET ALL PRODUCTS ----------------
@app.route("/api/products", methods=["GET"])
def get_products():
    products = Product.query.all()
    return jsonify([p.to_dict() for p in products])


# ---------------- PLACE ORDER ----------------
@app.route("/api/order", methods=["POST"])
def place_order():
    data = request.get_json()
    cart_items = data.get("cart")

    if not cart_items:
        return jsonify({"message": "Cart is empty"}), 400

    for item in cart_items:
        pid = item.get("_id")
        buy_qty = float(item.get("buyQty", 0))

        product = Product.query.get(int(pid))

        if not product:
            return jsonify({"message": f"Product {pid} not found"}), 404

        if product.qty < buy_qty:
            return jsonify({"message": f"Not enough stock for {product.crop}"}), 400

        product.qty -= buy_qty

    db.session.commit()
    return jsonify({"message": "Order placed successfully ✅"})


# ---------------- FARMER PRODUCTS ----------------
@app.route("/api/farmer/products", methods=["GET"])
@jwt_required()
def farmer_products():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.role != "farmer":
        return jsonify({"message": "Only farmers can access dashboard"}), 403

    products = Product.query.filter_by(farmer_id=user.id).all()
    return jsonify([p.to_dict() for p in products])


# ---------------- ADD PRODUCT ----------------
@app.route("/api/products", methods=["POST"])
@jwt_required()
def add_product():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.role != "farmer":
        return jsonify({"message": "Only farmers can add products"}), 403

    data = request.get_json()

    crop = data.get("crop")
    price = data.get("price")
    unit = data.get("unit")
    qty = data.get("qty") or data.get("quantity")
    state = data.get("state", "")
    district = data.get("district", "")
    organic = data.get("organic", False)
    description = data.get("description", "")
    category = data.get("category", "")

    if not crop or not price or not unit or not qty:
        return jsonify({"message": "crop, price, unit, qty are required"}), 400

    product = Product(
        crop=crop,
        category=category,
        price=float(price),
        unit=unit,
        qty=float(qty),
        state=state,
        district=district,
        organic=bool(organic),
        description=description,
        farmer_id=user.id
    )

    db.session.add(product)
    db.session.commit()

    return jsonify({"message": "Product added successfully", "product": product.to_dict()})


# ---------------- DELETE PRODUCT ----------------
@app.route("/api/products/<int:pid>", methods=["DELETE"])
@jwt_required()
def delete_product(pid):
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    if not user:
        return jsonify({"message": "User not found"}), 404

    product = Product.query.get(pid)

    if not product:
        return jsonify({"message": "Product not found"}), 404

    if user.role != "farmer":
        return jsonify({"message": "Only farmer can delete product"}), 403

    if product.farmer_id != user.id:
        return jsonify({"message": "You can delete only your products"}), 403

    db.session.delete(product)
    db.session.commit()

    return jsonify({"message": "Product deleted successfully"})


# ==========================================================
# PRICE PREDICTION API (MODEL 1) - UPDATED WITH MEAN VALUES
# ==========================================================
@app.route("/api/predict-price", methods=["POST"])
def predict_price():
    global model, crop_encoder, district_encoder, feature_defaults

    if model is None:
        return jsonify({"message": "Model not trained"}), 500

    data = request.get_json()

    crop = data.get("crop")
    district = data.get("district")
    month = int(data.get("month", 1))

    if not crop or not district:
        return jsonify({"message": "crop and district required"}), 400

    crop = str(crop).strip().title()
    district = str(district).strip().title()

    if crop not in crop_encoder.classes_ or district not in district_encoder.classes_:
        admin_price = AdminPrice.query.filter_by(crop=crop, district=district).first()
        if admin_price:
            return jsonify({
                "crop": crop,
                "district": district,
                "today_price": admin_price.price_per_quintal,
                "tomorrow_price": admin_price.price_per_quintal + 100,
                "advice": "✅ Using Admin Added Price",
                "source": "admin"
            })

        missing_field = "crop" if crop not in crop_encoder.classes_ else "district"
        return jsonify({"message": f"{missing_field.title()} '{crop if missing_field == 'crop' else district}' not found in dataset"}), 400

    crop_enc = crop_encoder.transform([crop])[0]
    district_enc = district_encoder.transform([district])[0]

    temp_mean = feature_defaults.get("temp_mean", 0)
    rainfall_mm = feature_defaults.get("rainfall_mm", 0)
    humidity = feature_defaults.get("humidity", 0)
    price_lag_7d = feature_defaults.get("price_lag_7d", 0)
    price_7d_avg = feature_defaults.get("price_7d_avg", 0)
    week = feature_defaults.get("week", 0)

    today_features = [[
        crop_enc,
        district_enc,
        month,
        temp_mean,
        rainfall_mm,
        humidity,
        price_lag_7d,
        price_7d_avg,
        week
    ]]

    today_price = float(model.predict(today_features)[0])

    next_month = month + 1
    if next_month > 12:
        next_month = 1

    tomorrow_features = [[
        crop_enc,
        district_enc,
        next_month,
        temp_mean,
        rainfall_mm,
        humidity,
        price_lag_7d,
        price_7d_avg,
        week
    ]]

    tomorrow_price = float(model.predict(tomorrow_features)[0])

    if tomorrow_price > today_price:
        advice = "📈 Price may increase → Wait & Sell Tomorrow"
    elif tomorrow_price < today_price:
        advice = "📉 Price may decrease → Sell Today"
    else:
        advice = "➖ Price stable → Sell Anytime"

    return jsonify({
        "crop": crop,
        "district": district,
        "month": month,
        "today_price": round(today_price, 2),
        "tomorrow_price": round(tomorrow_price, 2),
        "advice": advice
    })


# ==========================================================
# PRICE PREDICTION API (MODEL 2)
# ==========================================================
@app.route("/api/predict-price-2", methods=["POST"])
def predict_price_2():
    if model2 is None:
        return jsonify({"message": "Model 2 not trained"}), 500

    data = request.get_json()

    crop = data.get("crop")
    district = data.get("district")

    if not crop or not district:
        return jsonify({"message": "crop and district required"}), 400

    crop = str(crop).strip().title()
    district = str(district).strip().title()

    if crop not in crop_encoder2.classes_:
        return jsonify({"message": f"Crop '{crop}' not found in Model2 dataset"}), 400

    if district not in district_encoder2.classes_:
        return jsonify({"message": f"District '{district}' not found in Model2 dataset"}), 400

    crop_enc = crop_encoder2.transform([crop])[0]
    district_enc = district_encoder2.transform([district])[0]

    predicted_price = float(model2.predict([[crop_enc, district_enc]])[0])

    return jsonify({
        "crop": crop,
        "district": district,
        "predicted_price": round(predicted_price, 2)
    })


# ==========================================================
# ADMIN LOGIN
# ==========================================================
@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email and password required"}), 400

    admin = Admin.query.filter_by(email=email).first()

    if not admin:
        return jsonify({"message": "Admin not found"}), 404

    if admin.password != password:
        return jsonify({"message": "Invalid password"}), 401

    token = create_access_token(identity=f"admin_{admin.id}")

    return jsonify({
        "message": "Admin login successful",
        "token": token,
        "role": "admin",
        "admin": {
            "email": admin.email
        }
    })
# ==========================================================
# TRAIN BOTH MODELS API
# ==========================================================
@app.route("/api/train-model", methods=["GET"])
def train_model_api():
    ok1 = train_price_model()
    ok2 = train_price_model_2()

    if ok1 and ok2:
        return jsonify({"message": "✅ Both models trained successfully"})
    return jsonify({"message": "❌ Training failed"}), 500


# ==========================================================
# ADMIN PRICES CRUD
# ==========================================================
@app.route("/api/admin/prices", methods=["GET"])
@jwt_required()
def get_all_prices():
    auth_error = require_admin()
    if auth_error:
        return auth_error

    prices = AdminPrice.query.all()
    return jsonify([p.to_dict() for p in prices])


@app.route("/api/admin/prices", methods=["POST"])
@jwt_required()
def add_price():
    auth_error = require_admin()
    if auth_error:
        return auth_error

    data = request.get_json()

    crop = data.get("crop")
    district = data.get("district")
    price = data.get("price_per_quintal")

    if not crop or not district or not price:
        return jsonify({"message": "crop, district, price required"}), 400

    crop = str(crop).strip().title()
    district = str(district).strip().title()
    existing_price = AdminPrice.query.filter_by(crop=crop, district=district).first()
    if existing_price:
        return jsonify({"message": "Price for this crop and district already exists"}), 400

    new_price = AdminPrice(
        crop=crop,
        district=district,
        price_per_quintal=float(price)
    )

    db.session.add(new_price)
    db.session.commit()

    return jsonify({"message": "✅ Price added successfully"})


@app.route("/api/admin/prices/<int:pid>", methods=["PUT"])
@jwt_required()
def update_price(pid):
    auth_error = require_admin()
    if auth_error:
        return auth_error

    data = request.get_json()

    price_obj = AdminPrice.query.get(pid)
    if not price_obj:
        return jsonify({"message": "Price not found"}), 404

    if "crop" in data:
        price_obj.crop = data.get("crop").strip().title()
    if "district" in data:
        price_obj.district = data.get("district").strip().title()
    if "price_per_quintal" in data:
        price_obj.price_per_quintal = float(data.get("price_per_quintal"))

    db.session.commit()
    return jsonify({
        "message": "✅ Price updated successfully",
        "price": price_obj.to_dict()
    })


@app.route("/api/admin/prices/<int:pid>", methods=["DELETE"])
@jwt_required()
def delete_price(pid):
    auth_error = require_admin()
    if auth_error:
        return auth_error

    price_obj = AdminPrice.query.get(pid)

    if not price_obj:
        return jsonify({"message": "Price not found"}), 404

    db.session.delete(price_obj)
    db.session.commit()

    return jsonify({"message": "✅ Price deleted successfully"})


# ==========================================================
# ADMIN DELETE PRODUCT
# ==========================================================
@app.route("/api/admin/products/<int:pid>", methods=["DELETE"])
@jwt_required()
def admin_delete_product(pid):
    auth_error = require_admin()
    if auth_error:
        return auth_error

    product = Product.query.get(pid)
    if not product:
        return jsonify({"message": "Product not found"}), 404

    db.session.delete(product)
    db.session.commit()

    return jsonify({"message": "✅ Product deleted successfully by admin"})


# ==========================================================
# ADMIN DELETE USER
# ==========================================================
@app.route("/api/admin/users/<int:uid>", methods=["DELETE"])
@jwt_required()
def admin_delete_user(uid):
    auth_error = require_admin()
    if auth_error:
        return auth_error

    user = User.query.get(uid)
    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.role == "farmer":
        Product.query.filter_by(farmer_id=user.id).delete()

    db.session.delete(user)
    db.session.commit()

    return jsonify({"message": "✅ User deleted successfully by admin"})


# ==========================================================
# ADMIN GET USERS
# ==========================================================
@app.route("/api/admin/users", methods=["GET"])
@jwt_required()
def admin_get_users():
    auth_error = require_admin()
    if auth_error:
        return auth_error

    users = User.query.all()
    return jsonify([u.to_dict() for u in users])


# ==========================================================
# ADMIN ADD USER (FARMER / CONSUMER)
# ==========================================================
@app.route("/api/admin/users", methods=["POST"])
@jwt_required()
def admin_add_user():
    auth_error = require_admin()
    if auth_error:
        return auth_error

    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")
    role = data.get("role")
    district = data.get("district", "")

    if not name or not email or not password or not phone or not role:
        return jsonify({"message": "All fields are required"}), 400

    if len(phone) != 10 or not phone.isdigit():
        return jsonify({"message": "Phone number must be exactly 10 digits"}), 400

    if role not in ["farmer", "consumer"]:
        return jsonify({"message": "Role must be 'farmer' or 'consumer'"}), 400

    existing = User.query.filter_by(email=email).first()
    if existing:
        return jsonify({"message": "Email already registered"}), 400

    new_user = User(
        name=name,
        email=email,
        password=password,
        phone=phone,
        role=role,
        district=district
    )

    db.session.add(new_user)
    db.session.commit()

    return jsonify({
        "message": "✅ User created successfully",
        "user": new_user.to_dict()
    })


# ---------------- RUN ----------------
if __name__ == "__main__":
    app.run(debug=True, port=5000)