import { useEffect, useState } from "react";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const [prediction, setPrediction] = useState(null);

  const cropImages = {
    Tomato:
      "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=900&q=80",
    Onion:
      "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=900&q=80",
    Potato:
      "https://images.unsplash.com/photo-1582515073490-dc0c1f5b68c6?auto=format&fit=crop&w=900&q=80",
    Mango:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=900&q=80",
    Banana:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=80",
    Wheat:
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80",
    Rice:
      "https://images.unsplash.com/photo-1604908177074-20d8b54f9b1b?auto=format&fit=crop&w=900&q=80",
    Sugarcane:
      "https://images.unsplash.com/photo-1590086783191-a0694c7d1e6e?auto=format&fit=crop&w=900&q=80",
  };

  const getImage = (crop) => {
    return (
      cropImages[crop] ||
      "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=900&q=80"
    );
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/farmer/products", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Failed to fetch products");
        return;
      }

      setProducts(data);
    } catch (err) {
      setMsg("❌ Backend not running or API error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Delete failed");
        return;
      }

      setProducts(products.filter((p) => p._id !== id));
      setMsg("✅ Product deleted successfully");
    } catch (err) {
      alert("❌ Backend not running");
    }
  };

  // ✅ Predict Price Function
  const handlePredict = async (crop, district) => {
    try {
      const month = new Date().getMonth() + 1;

      const res = await fetch("http://localhost:5000/api/predict-price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop: crop,
          district: district,
          month: month,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Prediction failed");
        return;
      }

      setPrediction(data);
    } catch (err) {
      alert("❌ Backend not running or API error");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>🌾 Farmer Dashboard</h1>
          <p style={styles.subTitle}>Get Fresh Crop In Your Home Door</p>
        </div>

        <div style={styles.headerBtns}>
          <button
            style={styles.addBtn}
            onClick={() => (window.location.href = "/add-product")}
          >
            + Add Product
          </button>

          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* ✅ Prediction Box */}
      {prediction && (
        <div style={styles.predictBox}>
          <h2 style={styles.predictTitle}>📊 Price Prediction Result</h2>
          <p style={styles.predictText}>
            <b>Crop:</b> {prediction.crop}
          </p>
          <p style={styles.predictText}>
            <b>Today Price:</b> ₹{prediction.today_price}
          </p>
          <p style={styles.predictText}>
            <b>Tomorrow Price:</b> ₹{prediction.tomorrow_price}
          </p>

          <p style={styles.advice}>{prediction.advice}</p>

          <button style={styles.closeBtn} onClick={() => setPrediction(null)}>
            Close
          </button>
        </div>
      )}

      {msg && <div style={styles.msg}>{msg}</div>}

      {loading ? (
        <p style={styles.loading}>Loading your products...</p>
      ) : products.length === 0 ? (
        <div style={styles.emptyBox}>
          <h2 style={styles.emptyTitle}>🚜 No products added yet</h2>
          <p style={styles.emptyText}>
            Start selling by adding your first crop product.
          </p>
          <button
            style={styles.bigAddBtn}
            onClick={() => (window.location.href = "/add-product")}
          >
            Add First Product →
          </button>
        </div>
      ) : (
        <div style={styles.grid}>
          {products.map((p) => (
            <div key={p._id} style={styles.card}>
              <img src={getImage(p.crop)} alt={p.crop} style={styles.img} />

              <div style={styles.cardBody}>
                <h2 style={styles.crop}>{p.crop}</h2>

                <div style={styles.row}>
                  <span style={styles.tag}>{p.category || "General"}</span>
                  {p.organic && <span style={styles.organic}>🌿 Organic</span>}
                </div>

                <p style={styles.text}>
                  <b>Price:</b> ₹{p.price} / {p.unit}
                </p>
                <p style={styles.text}>
                  <b>Stock:</b> {p.qty}
                </p>
                <p style={styles.text}>
                  <b>Location:</b> {p.district}, {p.state}
                </p>

                <p style={styles.desc}>
                  {p.description || "No description provided."}
                </p>

                <div style={styles.actions}>
                  {/* 🔮 Predict Button */}
                  <button
                    style={styles.predictBtn}
                    onClick={() => handlePredict(p.crop, p.district)}
                  >
                    Predict
                  </button>

                  {/* 🗑 Delete Button */}
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(p._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "25px",
    background: "linear-gradient(135deg,#d8f3dc,#b7e4c7)",
    fontFamily: "Poppins, Arial, sans-serif",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
    padding: "18px 22px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.6)",
    backdropFilter: "blur(10px)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.15)",
  },

  title: {
    margin: 0,
    fontSize: "30px",
    fontWeight: "900",
    color: "#1b4332",
  },

  subTitle: {
    marginTop: "6px",
    fontSize: "14px",
    fontWeight: "600",
    color: "#444",
  },

  headerBtns: {
    display: "flex",
    gap: "12px",
  },

  addBtn: {
    padding: "12px 18px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontWeight: "800",
    cursor: "pointer",
    fontSize: "14px",
  },

  logoutBtn: {
    padding: "12px 18px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#b00020,#ff4d6d)",
    color: "white",
    fontWeight: "800",
    cursor: "pointer",
    fontSize: "14px",
  },

  msg: {
    padding: "12px",
    marginBottom: "18px",
    borderRadius: "12px",
    background: "#fff3cd",
    fontWeight: "800",
    color: "#856404",
  },

  loading: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#333",
  },

  emptyBox: {
    marginTop: "80px",
    textAlign: "center",
    padding: "40px",
    borderRadius: "22px",
    background: "rgba(255,255,255,0.75)",
    backdropFilter: "blur(12px)",
    boxShadow: "0px 10px 25px rgba(0,0,0,0.18)",
  },

  emptyTitle: {
    fontSize: "26px",
    fontWeight: "900",
    color: "#1b4332",
  },

  emptyText: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#555",
    marginTop: "10px",
  },

  bigAddBtn: {
    marginTop: "20px",
    padding: "14px 22px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontWeight: "900",
    fontSize: "16px",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(290px,1fr))",
    gap: "22px",
  },

  card: {
    borderRadius: "20px",
    overflow: "hidden",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 10px 25px rgba(0,0,0,0.18)",
  },

  img: {
    width: "100%",
    height: "170px",
    objectFit: "cover",
  },

  cardBody: {
    padding: "16px",
  },

  crop: {
    margin: "0px",
    fontSize: "22px",
    fontWeight: "900",
    color: "#2d6a4f",
  },

  row: {
    display: "flex",
    gap: "10px",
    marginTop: "10px",
    marginBottom: "10px",
    flexWrap: "wrap",
  },

  tag: {
    padding: "6px 10px",
    borderRadius: "12px",
    background: "#e9f5ec",
    fontWeight: "800",
    fontSize: "12px",
    color: "#2d6a4f",
  },

  organic: {
    padding: "6px 10px",
    borderRadius: "12px",
    background: "#d1f7c4",
    fontWeight: "900",
    fontSize: "12px",
    color: "#1b4332",
  },

  text: {
    margin: "6px 0",
    fontWeight: "700",
    fontSize: "14px",
    color: "#333",
  },

  desc: {
    marginTop: "10px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#555",
    fontStyle: "italic",
  },

  actions: {
    marginTop: "14px",
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
  },

  predictBtn: {
    flex: 1,
    padding: "10px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#ff9f1c,#ffbf69)",
    color: "#222",
    fontWeight: "900",
    cursor: "pointer",
  },

  deleteBtn: {
    flex: 1,
    padding: "10px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#b00020,#ff4d6d)",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
  },

  predictBox: {
    background: "rgba(255,255,255,0.9)",
    padding: "20px",
    borderRadius: "18px",
    marginBottom: "20px",
    boxShadow: "0px 10px 25px rgba(0,0,0,0.18)",
  },

  predictTitle: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "900",
    color: "#1b4332",
  },

  predictText: {
    margin: "8px 0",
    fontWeight: "700",
    fontSize: "14px",
  },

  advice: {
    marginTop: "12px",
    fontSize: "16px",
    fontWeight: "900",
    color: "#2d6a4f",
  },

  closeBtn: {
    marginTop: "14px",
    padding: "10px 14px",
    borderRadius: "12px",
    border: "none",
    background: "#333",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
  },
};