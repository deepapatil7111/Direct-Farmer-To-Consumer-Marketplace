import { useEffect, useState } from "react";

export default function CustomerProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]); // ✅ CART STATE
  const [selectedQty, setSelectedQty] = useState({});

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.log("API error", err));

    // ✅ FIX: LOAD CART FROM LOCALSTORAGE
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(savedCart);
  }, []);

  const categories = [
    "All",
    "Vegetables",
    "Grains",
    "Fruits",
    "Oilseeds",
    "Spices",
    "Nuts",
    "Fiber",
  ];

  const quantityOptions = [
    { label: "10 Kg", value: 10 },
    { label: "20 Kg", value: 20 },
    { label: "50 Kg", value: 50 },
    { label: "1 Quintal (100 Kg)", value: 100 },
    { label: "1 Ton (1000 Kg)", value: 1000 },
  ];

  const filtered = products.filter((p) => {
    const matchCat = category === "All" || p.category === category;

    const matchSearch =
      (p.crop || "").toLowerCase().includes(search.toLowerCase());

    return matchCat && matchSearch;
  });

  // ✅ ADD TO CART (FIXED WITH QUANTITY)
  const addToCart = (item) => {
    const qty = selectedQty[item._id] || 10; // default 10kg

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    cart.push({
      _id: item._id,
      crop: item.crop,
      price: item.price,
      unit: item.unit,
      buyQty: qty,
    });

    localStorage.setItem("cart", JSON.stringify(cart));

    alert(`Added ${qty} Kg to cart 🛒`);
  };

  return (
    <div style={styles.page}>
      {/* HERO */}
      <div style={styles.hero}>
        <h1>🌾 Fresh From Farmers</h1>
        <p>Direct marketplace — Best Price Guaranteed</p>

        <button
          style={styles.cartBtn}
          onClick={() => (window.location.href = "/cart")}
        >
          🛒 View Cart ({cart.length})
        </button>

        <input
          style={styles.search}
          placeholder="Search crops..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* CART INFO */}
      <div style={{ marginBottom: "10px" }}>
        🛒 Cart Items: {cart.length}
      </div>

      {/* CATEGORIES */}
      <div style={styles.catRow}>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            style={{
              ...styles.catBtn,
              background: category === c ? "#2d6a4f" : "#eee",
              color: category === c ? "white" : "#333",
            }}
          >
            {c}
          </button>
        ))}
      </div>

      {/* PRODUCTS */}
      <div style={styles.grid}>
        {filtered.map((p) => (
          <div key={p._id} style={styles.card}>
            <div style={styles.badge}>{p.category}</div>

            <h2>{p.crop}</h2>

            <p style={styles.price}>
              ₹{p.price} / {p.unit}
            </p>

            <p style={styles.stock}>Stock: {p.qty}</p>

            <p style={styles.farmer}>👨‍🌾 {p.farmerId?.name}</p>

            {/* ✅ Quantity Dropdown (FIXED PLACE) */}
            <select
              style={styles.qtySelect}
              value={selectedQty[p._id] || 10}
              onChange={(e) =>
                setSelectedQty({
                  ...selectedQty,
                  [p._id]: Number(e.target.value),
                })
              }
            >
              {quantityOptions.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>

            <button
              style={styles.btn}
              onClick={() => {
                addToCart(p);
                window.location.href = "/cart";
              }}
            >
              🛒 Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= UI STYLES (UNCHANGED) ================= */

const styles = {
  page: {
    background: "#f6fff8",
    minHeight: "100vh",
    padding: "20px",
    fontFamily: "Arial",
  },

  hero: {
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    padding: "30px",
    borderRadius: "16px",
    textAlign: "center",
    marginBottom: "20px",
  },

  search: {
    marginTop: "15px",
    padding: "12px",
    width: "60%",
    borderRadius: "10px",
    border: "none",
  },

  catRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "20px",
  },

  catBtn: {
    padding: "8px 14px",
    border: "none",
    borderRadius: "20px",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
    gap: "16px",
  },

  card: {
    background: "white",
    padding: "16px",
    borderRadius: "14px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
    transition: "0.3s",
  },

  badge: {
    background: "#d8f3dc",
    padding: "4px 8px",
    borderRadius: "8px",
    fontSize: "12px",
    display: "inline-block",
    marginBottom: "8px",
  },

  price: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "#2d6a4f",
  },

  stock: {
    fontSize: "13px",
    color: "#555",
  },

  farmer: {
    fontSize: "13px",
    marginTop: "6px",
    color: "#333",
  },

  qtySelect: {
    width: "100%",
    marginTop: "8px",
    padding: "10px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    outline: "none",
    fontWeight: "bold",
  },

  btn: {
    width: "100%",
    marginTop: "10px",
    padding: "10px",
    border: "none",
    borderRadius: "10px",
    background: "#2d6a4f",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },

  cartBtn: {
    marginTop: "15px",
    padding: "12px 20px",
    border: "none",
    borderRadius: "12px",
    background: "#ffd166",
    color: "#1b4332",
    fontWeight: "900",
    cursor: "pointer",
    fontSize: "15px",
  },
};