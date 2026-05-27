import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";

// FIX LEAFLET ICON ISSUE
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

export default function Tracking() {
  const [location, setLocation] = useState(null);

  // Farmer location (fixed demo)
  const farmerLocation = { lat: 15.3647, lng: 75.1239 };

  // Order progress (0 to 4)
  const [step, setStep] = useState(2);

  const steps = [
    "Order Confirmed",
    "Packed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        alert("Location permission denied!");
      }
    );

    // AUTO PROGRESS DEMO (optional)
    const timer = setInterval(() => {
      setStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  if (!location) {
    return (
      <h2 style={{ textAlign: "center", marginTop: "50px" }}>
        📍 Loading Tracking...
      </h2>
    );
  }

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>📦 Track Your Order</h1>
        <p style={styles.subTitle}>Expected Delivery: Tomorrow</p>

        <button
          style={styles.backBtn}
          onClick={() => (window.location.href = "/customer")}
        >
          ⬅ Back to Products
        </button>
      </div>

      {/* ORDER CARD */}
      <div style={styles.orderCard}>
        <h2 style={styles.sectionTitle}>🧾 Order Details</h2>

        <p>
          <b>Order ID:</b> AGRO-2026-12345
        </p>
        <p>
          <b>Payment Mode:</b> Cash On Delivery
        </p>
        <p>
          <b>Current Status:</b>{" "}
          <span style={styles.statusText}>{steps[step]}</span>
        </p>
      </div>

      {/* TRACKING BAR */}
      <div style={styles.trackCard}>
        <h2 style={styles.sectionTitle}>🚚 Delivery Status</h2>

        <div style={styles.stepRow}>
          {steps.map((s, index) => (
            <div key={index} style={styles.stepBox}>
              <div
                style={{
                  ...styles.circle,
                  background: index <= step ? "#2d6a4f" : "#ccc",
                }}
              >
                {index <= step ? "✓" : index + 1}
              </div>

              <p
                style={{
                  ...styles.stepText,
                  color: index <= step ? "#2d6a4f" : "#777",
                }}
              >
                {s}
              </p>

              {index !== steps.length - 1 && (
                <div
                  style={{
                    ...styles.line,
                    background: index < step ? "#2d6a4f" : "#ccc",
                  }}
                ></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* MAP CARD */}
      <div style={styles.mapCard}>
        <h2 style={styles.sectionTitle}>📍 Live Map Tracking</h2>

        <div style={styles.mapBox}>
          <MapContainer
            center={[location.lat, location.lng]}
            zoom={7}
            style={{ height: "420px", width: "100%", borderRadius: "16px" }}
          >
            <TileLayer
              attribution="© OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* FARMER */}
            <Marker position={[farmerLocation.lat, farmerLocation.lng]}>
              <Popup>👨‍🌾 Farmer Location</Popup>
            </Marker>

            {/* CUSTOMER */}
            <Marker position={[location.lat, location.lng]}>
              <Popup>📦 Delivery Location</Popup>
            </Marker>

            {/* ROUTE LINE */}
            <Polyline
              positions={[
                [farmerLocation.lat, farmerLocation.lng],
                [location.lat, location.lng],
              ]}
              pathOptions={{ color: "blue", weight: 5 }}
            />
          </MapContainer>
        </div>
      </div>

      {/* SUPPORT */}
      <div style={styles.footer}>
        <button
          style={styles.supportBtn}
          onClick={() => alert("Support will be added soon 📞")}
        >
          📞 Contact Support
        </button>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const styles = {
  page: {
    minHeight: "100vh",
    padding: "20px",
    background: "linear-gradient(135deg,#f1f8f4,#d8f3dc)",
    fontFamily: "Poppins, Arial, sans-serif",
  },

  header: {
    textAlign: "center",
    padding: "25px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 6px 20px rgba(0,0,0,0.1)",
    marginBottom: "20px",
  },

  title: {
    margin: 0,
    fontSize: "32px",
    fontWeight: "900",
    color: "#1b4332",
  },

  subTitle: {
    marginTop: "8px",
    fontSize: "14px",
    fontWeight: "700",
    color: "#555",
  },

  backBtn: {
    marginTop: "15px",
    padding: "12px 18px",
    borderRadius: "12px",
    border: "none",
    background: "#40916c",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
  },

  orderCard: {
    padding: "20px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
    marginBottom: "20px",
  },

  statusText: {
    fontWeight: "900",
    color: "#2d6a4f",
  },

  trackCard: {
    padding: "20px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
    marginBottom: "20px",
  },

  sectionTitle: {
    margin: "0 0 15px",
    fontWeight: "900",
    color: "#1b4332",
    fontSize: "20px",
  },

  stepRow: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
  },

  stepBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    flex: 1,
    minWidth: "120px",
    position: "relative",
  },

  circle: {
    height: "42px",
    width: "42px",
    borderRadius: "50%",
    color: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: "900",
    fontSize: "16px",
    marginBottom: "8px",
  },

  stepText: {
    fontSize: "13px",
    fontWeight: "800",
    textAlign: "center",
  },

  line: {
    height: "6px",
    width: "100%",
    position: "absolute",
    top: "18px",
    left: "60%",
    zIndex: -1,
    borderRadius: "10px",
  },

  mapCard: {
    padding: "20px",
    borderRadius: "18px",
    background: "rgba(255,255,255,0.9)",
    boxShadow: "0px 8px 22px rgba(0,0,0,0.12)",
    marginBottom: "20px",
  },

  mapBox: {
    borderRadius: "16px",
    overflow: "hidden",
  },

  footer: {
    display: "flex",
    justifyContent: "center",
    marginTop: "20px",
  },

  supportBtn: {
    padding: "14px 22px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontWeight: "900",
    cursor: "pointer",
    fontSize: "15px",
    width: "260px",
  },
};