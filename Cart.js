import { useEffect, useState } from "react";

export default function Cart() {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(savedCart);
  }, []);

  const removeItem = (index) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  // ✅ UPDATED TOTAL CALCULATION (Kg / Quintal / Ton)
  const getItemTotal = (item) => {
    const qtyKg = Number(item.buyQty || 1);
    const price = Number(item.price || 0);
    const unit = (item.unit || "").toLowerCase();

    if (unit.includes("kg")) {
      return price * qtyKg;
    }

    if (unit.includes("quintal") || unit.includes("q")) {
      return price * (qtyKg / 100);
    }

    if (unit.includes("ton")) {
      return price * (qtyKg / 1000);
    }

    return price * qtyKg;
  };

  const totalAmount = cart.reduce((sum, item) => sum + getItemTotal(item), 0);

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>🛒 My Cart</h1>

        <button
          style={styles.backBtn}
          onClick={() => (window.location.href = "/customer")}
        >
          ⬅ Back to Shopping
        </button>
      </div>

      {/* EMPTY CART */}
      {cart.length === 0 ? (
        <div style={styles.emptyBox}>
          <h2>No items in cart 😢</h2>
          <p>Add products from customer page</p>
        </div>
      ) : (
        <>
          {/* CART ITEMS */}
          <div style={styles.grid}>
            {cart.map((item, index) => (
              <div key={index} style={styles.card}>
                <h2 style={styles.crop}>{item.crop}</h2>

                <p style={styles.price}>
                  ₹{item.price} / {item.unit}
                </p>

                {/* ✅ SHOW QUANTITY */}
                <p style={styles.qty}>Quantity: {item.buyQty} Kg</p>

                {/* ✅ UPDATED ITEM TOTAL */}
                <p style={styles.itemTotal}>
                  Item Total: ₹{getItemTotal(item).toFixed(2)}
                </p>

                <button
                  style={styles.removeBtn}
                  onClick={() => removeItem(index)}
                >
                  ❌ Remove
                </button>
              </div>
            ))}
          </div>

          {/* TOTAL */}
          <div style={styles.totalBox}>
            <h2 style={styles.totalText}>Total: ₹{totalAmount.toFixed(2)}</h2>

            <div style={styles.btnRow}>
              <button style={styles.clearBtn} onClick={clearCart}>
                🗑 Clear Cart
              </button>

              <button
                style={styles.payBtn}
                onClick={() => (window.location.href = "/payment")}
              >
                💳 Pay Now
              </button>
            </div>
          </div>
        </>
      )}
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

  emptyBox: {
    textAlign: "center",
    padding: "40px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
    marginTop: "50px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
    gap: "18px",
  },

  card: {
    padding: "18px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
    transition: "0.3s",
  },

  crop: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "900",
    color: "#2d6a4f",
  },

  price: {
    fontSize: "18px",
    fontWeight: "800",
    marginTop: "10px",
    color: "#000",
  },

  qty: {
    marginTop: "6px",
    fontSize: "14px",
    fontWeight: "700",
    color: "#333",
  },

  itemTotal: {
    marginTop: "6px",
    fontSize: "15px",
    fontWeight: "900",
    color: "#1b4332",
  },

  removeBtn: {
    width: "100%",
    padding: "12px",
    marginTop: "14px",
    borderRadius: "12px",
    border: "none",
    background: "#d00000",
    color: "white",
    fontSize: "15px",
    fontWeight: "900",
    cursor: "pointer",
  },

  totalBox: {
    marginTop: "25px",
    padding: "20px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
  },

  totalText: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "900",
    color: "#1b4332",
  },

  btnRow: {
    display: "flex",
    gap: "12px",
    marginTop: "15px",
  },

  clearBtn: {
    flex: 1,
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "#6c757d",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
  },

  payBtn: {
    flex: 1,
    padding: "12px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
  },
};