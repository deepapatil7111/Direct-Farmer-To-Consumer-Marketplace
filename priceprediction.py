import { useState } from "react";

export default function PricePrediction() {
  const [crop, setCrop] = useState("");
  const [district, setDistrict] = useState("");
  const [month, setMonth] = useState("");
  const [result, setResult] = useState(null);
  const [msg, setMsg] = useState("");

  const predictPrice = async () => {
    setMsg("");
    setResult(null);

    if (!crop || !district || !month) {
      setMsg("Please fill all fields");
      return;
    }

    try {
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
        setMsg(data.message);
        return;
      }

      setResult(data);

    } catch (err) {
      setMsg("Backend connection error");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <h1 style={styles.heading}>
          🌾 Crop Price Prediction
        </h1>

        {msg && (
          <div style={styles.error}>
            {msg}
          </div>
        )}

        <input
          style={styles.input}
          type="text"
          placeholder="Enter Crop"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
        />

        <input
          style={styles.input}
          type="text"
          placeholder="Enter District"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />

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
          Predict Price
        </button>

        {result && (
          <div style={styles.resultBox}>

            <h2>Prediction Result</h2>

            <p>
              <b>Crop:</b> {result.crop}
            </p>

            <p>
              <b>District:</b> {result.district}
            </p>

            <p>
              <b>Current Price:</b> ₹ {result.today_price}
            </p>

            <p>
              <b>Next Month Price:</b> ₹ {result.tomorrow_price}
            </p>

            <p>
              <b>Advice:</b> {result.advice}
            </p>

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
    background: "#f4f7f9",
    fontFamily: "Arial",
  },

  card: {
    width: "400px",
    background: "white",
    padding: "30px",
    borderRadius: "15px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },

  heading: {
    marginBottom: "20px",
    color: "#2d6a4f",
    textAlign: "center",
  },

  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "10px",
    border: "1px solid #ccc",
  },

  button: {
    width: "100%",
    padding: "12px",
    background: "#2d6a4f",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  resultBox: {
    marginTop: "20px",
    padding: "15px",
    background: "#eef7f1",
    borderRadius: "10px",
  },

  error: {
    background: "#ffdede",
    padding: "10px",
    marginBottom: "15px",
    borderRadius: "8px",
    color: "red",
  },
};