import { useState } from "react";

export default function PricePrediction() {
  const [crop, setCrop] = useState("");
  const [district, setDistrict] = useState("");
  const [month, setMonth] = useState("");
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const crops = [
    "Rice",
    "Wheat",
    "Tomato",
    "Potato",
    "Onion",
    "Maize",
    "Sugarcane",
    "Cotton",
    "Ragi",
    "Groundnut"
  ];

  const districts = [
    "Mysore",
    "Bangalore",
    "Belgaum",
    "Tumkur",
    "Mandya",
    "Dharwad",
    "Bidar",
    "Shimoga"
  ];

  const predictPrice = async () => {
    setMsg("");
    setResult(null);

    if (!crop || !district || !month) {
      setMsg("⚠ Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/api/predict-price",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            crop,
            district,
            month,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Prediction Failed");
        return;
      }

      setResult(data);

    } catch (err) {
      setMsg("❌ Backend connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.overlay}></div>

      <div style={styles.card}>
        <h1 style={styles.heading}>
          🌾 AI Crop Price Prediction
        </h1>

        <p style={styles.subHeading}>
          Predict future crop market prices using AI
        </p>

        {msg && (
          <div style={styles.error}>
            {msg}
          </div>
        )}

        {/* Crop Dropdown */}
        <select
          style={styles.input}
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
        >
          <option value="">Select Crop</option>

          {crops.map((c, index) => (
            <option key={index} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* District Dropdown */}
        <select
          style={styles.input}
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        >
          <option value="">Select District</option>

          {districts.map((d, index) => (
            <option key={index} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Month */}
        <input
          style={styles.input}
          type="number"
          placeholder="Enter Month (1-12)"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />

        <button
          style={styles.button}
          onClick={predictPrice}
        >
          {loading ? "Predicting..." : "Predict Price"}
        </button>

        {result && (
          <div style={styles.resultBox}>

            <h2 style={styles.resultTitle}>
              📊 Prediction Result
            </h2>

            <div style={styles.resultCard}>
              <span>🌾 Crop</span>
              <b>{result.crop}</b>
            </div>

            <div style={styles.resultCard}>
              <span>📍 District</span>
              <b>{result.district}</b>
            </div>

            <div style={styles.resultCard}>
              <span>💰 Current Price</span>
              <b>₹ {result.today_price}</b>
            </div>

            <div style={styles.resultCard}>
              <span>📈 Next Month Price</span>
              <b>₹ {result.tomorrow_price}</b>
            </div>

            <div
              style={{
                ...styles.advice,
                background:
                  result.tomorrow_price > result.today_price
                    ? "#d8f3dc"
                    : "#ffe5d9",
              }}
            >
              {result.advice}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundImage:
      "url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1500&q=80')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    position: "relative",
    fontFamily: "Arial",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.55)",
  },

  card: {
    position: "relative",
    zIndex: 2,
    width: "420px",
    background: "rgba(255,255,255,0.95)",
    padding: "35px",
    borderRadius: "20px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
  },

  heading: {
    textAlign: "center",
    color: "#2d6a4f",
    marginBottom: "8px",
  },

  subHeading: {
    textAlign: "center",
    color: "#666",
    marginBottom: "25px",
  },

  input: {
    width: "100%",
    padding: "13px",
    marginBottom: "16px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    fontSize: "15px",
  },

  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "16px",
  },

  resultBox: {
    marginTop: "25px",
  },

  resultTitle: {
    textAlign: "center",
    marginBottom: "20px",
    color: "#2d6a4f",
  },

  resultCard: {
    display: "flex",
    justifyContent: "space-between",
    background: "#f4f7f9",
    padding: "12px",
    borderRadius: "10px",
    marginBottom: "10px",
  },

  advice: {
    marginTop: "15px",
    padding: "15px",
    borderRadius: "12px",
    textAlign: "center",
    fontWeight: "bold",
  },

  error: {
    background: "#ffe5e5",
    color: "red",
    padding: "10px",
    borderRadius: "10px",
    marginBottom: "15px",
  },
};