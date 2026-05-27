import { useState } from "react";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    district: "",
    role: "farmer",
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setMsg("");

    if (
      !form.name ||
      !form.email ||
      !form.password ||
      !form.phone ||
      !form.role
    ) {
      setMsg("⚠ All fields are required");
      return;
    }

    if (form.phone.length !== 10 || isNaN(form.phone)) {
      setMsg("⚠ Phone number must be 10 digits");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Registration Failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setMsg("✅ Registration Successful!");

      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } catch (err) {
      setMsg("❌ Backend not running or API error");
    } finally {
      setLoading(false);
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
            Direct Farmer to Consumer Marketplace <br />
            Fresh crops, fair price, trusted farmers.
          </p>

          <div style={styles.statsRow}>
            <div style={styles.statBox}>
              <h2 style={styles.statNum}>2500+</h2>
              <p style={styles.statText}>Farmers</p>
            </div>

            <div style={styles.statBox}>
              <h2 style={styles.statNum}>12000+</h2>
              <p style={styles.statText}>Customers</p>
            </div>

            <div style={styles.statBox}>
              <h2 style={styles.statNum}>98%</h2>
              <p style={styles.statText}>Trusted</p>
            </div>
          </div>

          <div style={styles.quote}>
            “Eat fresh. Support local farmers. Build a strong agriculture
            future.”
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.right}>
          <div style={styles.card}>
            <h2 style={styles.title}>Create Account 📝</h2>
            <p style={styles.subTitle}>Register to continue</p>

            {msg && <div style={styles.message}>{msg}</div>}

            <label style={styles.label}>Full Name</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Enter full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="example@gmail.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <label style={styles.label}>Password</label>
            <input
              style={styles.input}
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <label style={styles.label}>Phone</label>
            <input
              style={styles.input}
              type="text"
              placeholder="10 digit number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <label style={styles.label}>District</label>
            <input
              style={styles.input}
              type="text"
              placeholder="Enter district"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
            />

            <label style={styles.label}>Role</label>
            <select
              style={styles.input}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="farmer">Farmer</option>
              <option value="consumer">Consumer</option>
              <option value="AdminDashboard">Admin</option>
            </select>

            <button
              style={{
                ...styles.button,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "not-allowed" : "pointer",
              }}
              onClick={handleRegister}
              disabled={loading}
            >
              {loading ? "Registering..." : "Register →"}
            </button>

            <p style={styles.footer}>
              Already have an account?{" "}
              <span
                style={styles.link}
                onClick={() => (window.location.href = "/login")}
              >
                Login
              </span>
            </p>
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
    maxWidth: "1180px",
    height: "600px",
    display: "flex",
    borderRadius: "22px",
    overflow: "hidden",
    boxShadow: "0px 12px 35px rgba(0,0,0,0.4)",
    background: "rgba(255,255,255,0.12)",
    backdropFilter: "blur(12px)",
  },

  left: {
    flex: 1.2,
    padding: "55px 45px",
    color: "white",
    background: "rgba(0,0,0,0.25)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  brand: {
    fontSize: "44px",
    marginBottom: "10px",
    fontWeight: "800",
    letterSpacing: "1px",
  },

  tagline: {
    fontSize: "16px",
    opacity: 0.9,
    lineHeight: "1.7",
    marginBottom: "30px",
  },

  statsRow: {
    display: "flex",
    gap: "14px",
    marginBottom: "28px",
  },

  statBox: {
    flex: 1,
    background: "rgba(255,255,255,0.14)",
    padding: "14px",
    borderRadius: "14px",
    textAlign: "center",
  },

  statNum: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "800",
    color: "#ffd166",
  },

  statText: {
    margin: 0,
    fontSize: "12px",
    opacity: 0.8,
  },

  quote: {
    marginTop: "10px",
    fontSize: "14px",
    fontStyle: "italic",
    opacity: 0.85,
    lineHeight: "1.6",
  },

  right: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "30px",
  },

  card: {
    width: "150%",
    maxWidth: "440px",
    background: "rgba(255,255,255,0.95)",
    borderRadius: "18px",
    padding: "35px",
    boxShadow: "0px 10px 25px rgba(0,0,0,0.2)",
  },

  title: {
    fontSize: "26px",
    marginBottom: "6px",
    color: "#1b4332",
    fontWeight: "800",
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
    fontWeight: "600",
  },

  label: {
    fontSize: "13px",
    fontWeight: "700",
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
    background: "white",
  },

  button: {
    width: "100%",
    padding: "13px",
    marginTop: "22px",
    borderRadius: "12px",
    border: "none",
    background: "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontSize: "16px",
    fontWeight: "800",
  },

  footer: {
    marginTop: "18px",
    textAlign: "center",
    fontSize: "14px",
    color: "#555",
  },

  link: {
    color: "#2d6a4f",
    fontWeight: "800",
    cursor: "pointer",
  },
};