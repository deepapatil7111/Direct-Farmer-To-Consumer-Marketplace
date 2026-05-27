import { useEffect, useState } from "react";

export default function Tracking() {
  const [status, setStatus] = useState("Packed");

  useEffect(() => {
    // Auto change status every 4 seconds (demo)
    const steps = ["Packed", "Shipped", "Out for Delivery", "Delivered"];
    let i = 0;

    const interval = setInterval(() => {
      i++;
      if (i < steps.length) {
        setStatus(steps[i]);
      } else {
        clearInterval(interval);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>📍 Order Tracking</h1>

        <button
          style={styles.backBtn}
          onClick={() => (window.location.href = "/customer")}
        >
          ⬅ Back Home
        </button>
      </div>

      <div style={styles.box}>
        <h2 style={styles.subTitle}>Current Status:</h2>
        <h1 style={styles.status}>{status}</h1>

        <div style={styles.timeline}>
          <div style={statusBox(status, "Packed")}>📦 Packed</div>
          <div style={statusBox(status, "Shipped")}>🚚 Shipped</div>
          <div style={statusBox(status, "Out for Delivery")}>📍 Out for Delivery</div>
          <div style={statusBox(status, "Delivered")}>✅ Delivered</div>
        </div>

        <div style={styles.mapBox}>
          <h3 style={styles.mapTitle}>🗺 Live Tracking (Demo Map)</h3>
          <iframe
            title="map"
            width="100%"
            height="300"
            style={{ borderRadius: "14px", border: "none" }}
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3151.835434509563!2d144.95373631550462!3d-37.8162797420219!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad65d43f1f5a33b%3A0x5045675218ce6e0!2sMelbourne%20VIC%2C%20Australia!5e0!3m2!1sen!2sin!4v1700000000000"
          ></iframe>
        </div>
      </div>
    </div>
  );
}

function statusBox(current, step) {
  const order = ["Packed", "Shipped", "Out for Delivery", "Delivered"];

  return {
    padding: "14px",
    borderRadius: "14px",
    fontWeight: "900",
    textAlign: "center",
    flex: 1,
    background: order.indexOf(current) >= order.indexOf(step) ? "#2d6a4f" : "#eee",
    color: order.indexOf(current) >= order.indexOf(step) ? "white" : "#333",
  };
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
    maxWidth: "800px",
    margin: "auto",
    padding: "25px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.92)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
  },

  subTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "900",
    color: "#2d6a4f",
  },

  status: {
    marginTop: "10px",
    fontSize: "34px",
    fontWeight: "900",
    color: "#1b4332",
  },

  timeline: {
    display: "flex",
    gap: "12px",
    marginTop: "20px",
    flexWrap: "wrap",
  },

  mapBox: {
    marginTop: "30px",
    padding: "18px",
    borderRadius: "16px",
    background: "#f6fff8",
    border: "1px solid #d8f3dc",
  },

  mapTitle: {
    marginBottom: "12px",
    fontWeight: "900",
    color: "#1b4332",
  },
};