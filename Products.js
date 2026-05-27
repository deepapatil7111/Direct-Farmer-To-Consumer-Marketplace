import { useEffect, useState } from "react";

export default function Payment() {
  const [cart, setCart] = useState([]);
  const [method, setMethod] = useState("COD");

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(savedCart);
  }, []);

  // ✅ TOTAL CALCULATION (Kg / Quintal / Ton)
  const getItemTotal = (item) => {
    const qtyKg = Number(item.buyQty || 1);
    const price = Number(item.price || 0);
    const unit = (item.unit || "").toLowerCase();

    if (unit.includes("kg")) return price * qtyKg;
    if (unit.includes("quintal") || unit.includes("q")) return price * (qtyKg / 100);
    if (unit.includes("ton")) return price * (qtyKg / 1000);

    return price * qtyKg;
  };

  const totalAmount = cart.reduce((sum, item) => sum + getItemTotal(item), 0);

  // ✅ UPDATED PAYMENT FUNCTION (ONLY THIS UPDATED)
  const handlePayment = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    fetch("http://localhost:5000/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cart: cart }),
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message || "✅ Order Placed Successfully 🚚");

        localStorage.removeItem("cart");

        setTimeout(() => {
          window.location.href = "/tracking";
        }, 1000);
      })
      .catch(() => {
        alert("❌ Backend not running / Order API error");
      });
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>💳 Payment</h1>

        <button
          style={styles.backBtn}
          onClick={() => (window.location.href = "/cart")}
        >
          ⬅ Back to Cart
        </button>
      </div>

      {/* BOX */}
      <div style={styles.box}>
        <h2 style={styles.subTitle}>Choose Payment Method</h2>

        <p style={styles.total}>Total Amount: ₹{totalAmount.toFixed(2)}</p>

        {/* METHODS */}
        <div style={styles.methodRow}>
          <button
            style={{
              ...styles.methodBtn,
              background: method === "COD" ? "#2d6a4f" : "#eee",
              color: method === "COD" ? "white" : "#333",
            }}
            onClick={() => setMethod("COD")}
          >
            🚚 Cash On Delivery
          </button>

          <button
            style={{
              ...styles.methodBtn,
              background: method === "CARD" ? "#2d6a4f" : "#eee",
              color: method === "CARD" ? "white" : "#333",
            }}
            onClick={() => setMethod("CARD")}
          >
            💳 Debit / Credit Card
          </button>

          <button
            style={{
              ...styles.methodBtn,
              background: method === "UPI" ? "#2d6a4f" : "#eee",
              color: method === "UPI" ? "white" : "#333",
            }}
            onClick={() => setMethod("UPI")}
          >
            📱 UPI
          </button>
        </div>

        {/* COD */}
        {method === "COD" && (
          <div style={styles.detailBox}>
            <h3 style={styles.methodTitle}>Cash On Delivery</h3>
            <p style={styles.text}>
              Pay cash when product is delivered to your home 🚚
            </p>
          </div>
        )}

        {/* CARD */}
        {method === "CARD" && (
          <div style={styles.detailBox}>
            <h3 style={styles.methodTitle}>Card Payment</h3>

            <input style={styles.input} placeholder="Card Number" />
            <input style={styles.input} placeholder="Card Holder Name" />

            <div style={styles.row}>
              <input style={styles.smallInput} placeholder="MM/YY" />
              <input style={styles.smallInput} placeholder="CVV" />
            </div>
          </div>
        )}

        {/* UPI */}
        {method === "UPI" && (
          <div style={styles.detailBox}>
            <h3 style={styles.methodTitle}>UPI Payment</h3>
            <input style={styles.input} placeholder="Enter UPI ID (abc@upi)" />
          </div>
        )}

        {/* PAY BUTTON */}
        <button style={styles.payBtn} onClick={handlePayment}>
          ✅ Confirm Order ₹{totalAmount.toFixed(2)}
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "20px",
    background: "linear-gradient(135deg,#f1f8f4,#d8f3dc)",
    fontFamily: "Poppins, Arial, sans-serif",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 20px",
    borderRadius: "14px",
    background: "rgba(255,255,255,0.85)",
    boxShadow: "0px 6px 20px rgba(0,0,0,0.1)",
    marginBottom: "20px",
  },

  title: {
    margin: 0,
    fontWeight: "900",
    color: "#1b4332",
    fontSize: "28px",
  },

  backBtn: {
    padding: "10px 14px",
    borderRadius: "12px",
    border: "none",
    background: "#40916c",
    color: "white",
    fontWeight: "800",
    cursor: "pointer",
  },

  box: {
    maxWidth: "650px",
    margin: "auto",
    padding: "25px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.92)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
  },

  subTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "900",
    color: "#2d6a4f",
  },

  total: {
    fontSize: "18px",
    fontWeight: "900",
    marginTop: "12px",
    color: "#000",
  },

  methodRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "18px",
  },

  methodBtn: {
    flex: 1,
    minWidth: "180px",
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    fontWeight: "900",
    cursor: "pointer",
  },

  detailBox: {
    marginTop: "20px",
    padding: "18px",
    borderRadius: "14px",
    background: "#f6fff8",
    border: "1px solid #d8f3dc",
  },

  methodTitle: {
    margin: 0,
    fontWeight: "900",
    color: "#1b4332",
    fontSize: "16px",
  },

  text: {
    marginTop: "10px",
    fontWeight: "700",
    color: "#444",
  },

  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    marginTop: "12px",
    fontSize: "14px",
  },

  row: {
    display: "flex",
    gap: "10px",
    marginTop: "12px",
  },

  smallInput: {
    flex: 1,
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #ccc",
    fontSize: "14px",
  },

  payBtn: {
    width: "100%",
    padding: "14px",
    marginTop: "25px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontSize: "16px",
    fontWeight: "900",
    cursor: "pointer",
  },
};