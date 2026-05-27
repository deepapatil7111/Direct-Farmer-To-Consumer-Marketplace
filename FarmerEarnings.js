import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

export default function FarmerEarnings() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:5000/api/farmer/products",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (!Array.isArray(data)) {
        console.log(data);
        alert(data.message || "Failed to fetch products");
        return;
      }

      setProducts(data);

      // TOTAL EARNINGS
      let sum = 0;

      data.forEach((item) => {
        sum += Number(item.price) * Number(item.qty);
      });

      setTotal(sum);

    } catch (err) {
      console.log(err);
      alert("Backend not running or API error");
    } finally {
      setLoading(false);
    }
  };

  // CHART DATA
  const chartData = products.map((item) => ({
    crop: item.crop,
    earnings: item.price * item.qty,
  }));

  return (
    <div style={styles.page}>

      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.heading}>
          💰 Farmer Earnings Dashboard
        </h1>

        <button
          style={styles.logoutBtn}
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            window.location.href = "/login";
          }}
        >
          Logout
        </button>
      </div>

      {/* TOTAL CARD */}
      <div style={styles.card}>
        <h2>Total Earnings</h2>

        <h1 style={styles.amount}>
          ₹ {total.toFixed(2)}
        </h1>

        <p style={styles.smallText}>
          Total income from all uploaded products
        </p>
      </div>

      {/* LOADING */}
      {loading ? (
        <div style={styles.loading}>
          Loading earnings...
        </div>
      ) : (
        <>
          {/* NO PRODUCTS */}
          {products.length === 0 ? (
            <div style={styles.noData}>
              No Products Found
            </div>
          ) : (
            <>
              {/* CHART */}
              <div style={styles.chartBox}>

                <h2 style={{ marginBottom: 20 }}>
                  📊 Crop Earnings Chart
                </h2>

                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={chartData}>

                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="crop" />

                    <YAxis />

                    <Tooltip />

                    <Legend />

                    <Bar
                      dataKey="earnings"
                      fill="#2d6a4f"
                      radius={[8, 8, 0, 0]}
                    />

                  </BarChart>
                </ResponsiveContainer>

              </div>

              {/* TABLE */}
              <div style={styles.tableBox}>

                <h2>🌾 Product Earnings</h2>

                <table style={styles.table}>

                  <thead>
                    <tr>
                      <th style={styles.th}>Crop</th>
                      <th style={styles.th}>Price</th>
                      <th style={styles.th}>Quantity</th>
                      <th style={styles.th}>Total</th>
                    </tr>
                  </thead>

                  <tbody>

                    {products.map((item) => (

                      <tr key={item._id}>

                        <td style={styles.td}>
                          {item.crop}
                        </td>

                        <td style={styles.td}>
                          ₹ {item.price}
                        </td>

                        <td style={styles.td}>
                          {item.qty}
                        </td>

                        <td style={styles.td}>
                          ₹ {(item.price * item.qty).toFixed(2)}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>
            </>
          )}
        </>
      )}

    </div>
  );
}

const styles = {
  page: {
    padding: "30px",
    background: "#f4f7f9",
    minHeight: "100vh",
    fontFamily: "Arial",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px",
  },

  heading: {
    color: "#2d6a4f",
    margin: 0,
  },

  logoutBtn: {
    background: "#d62828",
    color: "white",
    border: "none",
    padding: "10px 18px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  card: {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    marginBottom: "30px",
    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
  },

  amount: {
    color: "#2d6a4f",
    marginTop: "10px",
    fontSize: "42px",
  },

  smallText: {
    color: "gray",
    marginTop: "8px",
  },

  loading: {
    background: "white",
    padding: "30px",
    borderRadius: "15px",
    textAlign: "center",
    fontSize: "20px",
    fontWeight: "bold",
  },

  noData: {
    background: "white",
    padding: "30px",
    borderRadius: "15px",
    textAlign: "center",
    fontSize: "22px",
    color: "gray",
  },

  chartBox: {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    marginBottom: "30px",
    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
  },

  tableBox: {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
  },

  th: {
    background: "#2d6a4f",
    color: "white",
    padding: "14px",
    textAlign: "left",
  },

  td: {
    padding: "14px",
    borderBottom: "1px solid #ddd",
  },
};