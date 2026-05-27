import { useState } from "react";

export default function AddProduct() {
  const [form, setForm] = useState({
    crop: "",
    category: "",
    price: "per Kg",
    unit: "Kg",
    qty: "",
    state: "Karnataka",
    district: "",
    organic: false,
    description: "",
  });

  const [msg, setMsg] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [loadingPredict, setLoadingPredict] = useState(false);
  const [loadingAdd, setLoadingAdd] = useState(false);

  // ---------------- Predict Price ----------------
  const handlePredict = async () => {
    setMsg("");
    setPrediction(null);

    if (!form.crop || !form.district) {
      setMsg("⚠ Please enter Crop and District to predict price");
      return;
    }

    try {
      setLoadingPredict(true);

      const res = await fetch("http://localhost:5000/api/predict-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: form.crop,
          district: form.district,
          month: new Date().getMonth() + 1,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Prediction failed");
        return;
      }

      setPrediction(data);

      // ✅ auto fill price
      setForm({ ...form, price: data.today_price });

      setMsg("✅ Price predicted successfully!");
    } catch (err) {
      setMsg("❌ Backend not running or API error");
    } finally {
      setLoadingPredict(false);
    }
  };

  // ---------------- Add Product ----------------
  const handleAddProduct = async () => {
    setMsg("");

    if (!form.crop || !form.qty || !form.district) {
      setMsg("⚠ Please fill Crop, Quantity and District");
      return;
    }

    if (!form.price) {
      setMsg("⚠ Please predict price first");
      return;
    }

    try {
      setLoadingAdd(true);

      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Failed to add product");
        return;
      }

      setMsg("✅ Product added successfully!");

      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 800);
    } catch (err) {
      setMsg("❌ Backend not running or API error");
    } finally {
      setLoadingAdd(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.overlay}></div>

      <div style={styles.container}>
        {/* LEFT PANEL */}
        <div style={styles.left}>
          <h1 style={styles.brand}>🌿 AgroConnect</h1>
          <p style={styles.tagline}>
            Add your crop products easily and get prediction based price.
          </p>

          <div style={styles.quote}>
            “If tomorrow price is higher → wait and sell tomorrow 🚀”
          </div>

          <button
            style={styles.backBtn}
            onClick={() => (window.location.href = "/dashboard")}
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.right}>
          <div style={styles.card}>
            <h2 style={styles.title}>➕ Add New Product</h2>
            <p style={styles.subTitle}>
              Fill details and predict best selling price
            </p>

            {msg && <div style={styles.message}>{msg}</div>}

            <label style={styles.label}>Crop Name</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Eg: Tomato"
              value={form.crop}
              onChange={(e) => setForm({ ...form, crop: e.target.value })}
            />

            <label style={styles.label}>Category</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Eg: Vegetables"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />

            <label style={styles.label}>District</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Eg: Belagavi"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
            />

            <label style={styles.label}>Quantity</label>
            <input
              style={styles.input}
              type="number"
              placeholder="Eg: 50"
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: e.target.value })}
            />

            <label style={styles.label}>Unit</label>
            <select
              style={styles.input}
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              <option value="Kg">Kg</option>
              <option value="Quintal">Quintal</option>
              <option value="Ton">Ton</option>
            </select>

            <label style={styles.label}>Price (Auto Predicted)</label>
            <input
              style={styles.input}
              type="number"
              value={form.price}
              readOnly
              placeholder="Click Predict Price"
            />

            <label style={styles.label}>Description</label>
            <textarea
              style={styles.textarea}
              placeholder="Write about crop quality..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            ></textarea>

            <div style={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={form.organic}
                onChange={(e) =>
                  setForm({ ...form, organic: e.target.checked })
                }
              />
              <span style={styles.checkboxText}>🌿 Organic Product</span>
            </div>

            {/* BUTTONS */}
            <div style={styles.btnRow}>
              <button
                style={{
                  ...styles.predictBtn,
                  opacity: loadingPredict ? 0.7 : 1,
                }}
                onClick={handlePredict}
                disabled={loadingPredict}
              >
                {loadingPredict ? "Predicting..." : "📊 Predict Price"}
              </button>

              <button
                style={{
                  ...styles.addBtn,
                  opacity: loadingAdd ? 0.7 : 1,
                }}
                onClick={handleAddProduct}
                disabled={loadingAdd}
              >
                {loadingAdd ? "Adding..." : "➕ Add Product"}
              </button>
            </div>

            {/* SHOW PREDICTION RESULT */}
            {prediction && (
              <div style={styles.predBox}>
                <h3 style={styles.predTitle}>📈 Prediction Result</h3>
                <p style={styles.predText}>
                  <b>Today Price:</b> ₹{prediction.today_price}
                </p>
                <p style={styles.predText}>
                  <b>Tomorrow Price:</b> ₹{prediction.tomorrow_price}
                </p>
                <p style={styles.advice}>{prediction.advice}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    height: "100vh",
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundImage:
      "url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1500&q=80')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",
    fontFamily: "Poppins, Arial, sans-serif",
  },

  overlay: {
    position: "absolute",
    height: "100%",
    width: "100%",
    background: "rgba(0,0,0,0.55)",
    top: 0,
    left: 0,
  },

  container: {
    position: "relative",
    zIndex: 2,
    width: "92%",
    maxWidth: "1150px",
    height: "620px",
    display: "flex",
    borderRadius: "22px",
    overflow: "hidden",
    boxShadow: "0px 12px 35px rgba(0,0,0,0.4)",
    background: "rgba(255,255,255,0.12)",
    backdropFilter: "blur(12px)",
  },

  left: {
    flex: 1,
    padding: "60px 50px",
    color: "white",
    background: "rgba(0,0,0,0.25)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  brand: {
    fontSize: "44px",
    marginBottom: "10px",
    fontWeight: "900",
    letterSpacing: "1px",
  },

  tagline: {
    fontSize: "16px",
    opacity: 0.9,
    lineHeight: "1.7",
    marginBottom: "30px",
  },

  quote: {
    fontSize: "14px",
    fontStyle: "italic",
    opacity: 0.85,
    lineHeight: "1.6",
    marginBottom: "30px",
  },

  backBtn: {
    width: "200px",
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "rgba(255,255,255,0.2)",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
  },

  right: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px",
  },

  card: {
    width: "100%",
    maxWidth: "430px",
    background: "rgba(255,255,255,0.95)",
    borderRadius: "18px",
    padding: "35px",
    boxShadow: "0px 10px 25px rgba(0,0,0,0.2)",
    overflowY: "auto",
    maxHeight: "560px",
  },

  title: {
    fontSize: "26px",
    marginBottom: "6px",
    color: "#1b4332",
    fontWeight: "900",
  },

  subTitle: {
    marginBottom: "20px",
    color: "#666",
    fontSize: "14px",
  },

  message: {
    padding: "10px",
    borderRadius: "10px",
    background: "#e9f5ec",
    color: "#1b4332",
    fontSize: "14px",
    marginBottom: "14px",
    fontWeight: "700",
  },

  label: {
    fontSize: "13px",
    fontWeight: "800",
    marginTop: "10px",
    display: "block",
    color: "#333",
  },

  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    marginTop: "6px",
    outline: "none",
    fontSize: "14px",
  },

  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    marginTop: "6px",
    outline: "none",
    fontSize: "14px",
    height: "70px",
    resize: "none",
  },

  checkboxRow: {
    marginTop: "12px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  checkboxText: {
    fontWeight: "800",
    color: "#1b4332",
    fontSize: "14px",
  },

  btnRow: {
    display: "flex",
    gap: "10px",
    marginTop: "18px",
  },

  predictBtn: {
    flex: 1,
    padding: "13px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#0077b6,#0096c7)",
    color: "white",
    fontSize: "14px",
    fontWeight: "900",
    cursor: "pointer",
  },

  addBtn: {
    flex: 1,
    padding: "13px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontSize: "14px",
    fontWeight: "900",
    cursor: "pointer",
  },

  predBox: {
    marginTop: "20px",
    padding: "14px",
    borderRadius: "14px",
    background: "#f1faee",
    border: "1px solid #b7e4c7",
  },

  predTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "900",
    color: "#1b4332",
  },

  predText: {
    margin: "8px 0",
    fontWeight: "700",
    color: "#333",
  },

  advice: {
    marginTop: "10px",
    fontWeight: "900",
    color: "#007200",
    fontSize: "14px",
  },
};