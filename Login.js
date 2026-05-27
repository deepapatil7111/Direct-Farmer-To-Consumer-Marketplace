import { useState } from "react";

export default function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setMsg("");

    if (!form.email || !form.password) {
      setMsg("⚠ Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      // =========================
      // ADMIN LOGIN
      // =========================
      if (form.email === "admin123@gmail.com") {

        const adminRes = await fetch(
          "http://localhost:5000/api/admin/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(form),
          }
        );

        const adminData = await adminRes.json();

        if (!adminRes.ok) {
          setMsg(adminData.message || "Admin Login Failed");
          return;
        }

        localStorage.setItem(
          "adminToken",
          adminData.token
        );

        setMsg("✅ Admin Login Successful");

        setTimeout(() => {
          window.location.href =
            "/admin/dashboard";
        }, 1000);

        return;
      }

      // =========================
      // FARMER & CUSTOMER LOGIN
      // =========================
      const res = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMsg(data.message || "Login Failed");
        return;
      }

      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      setMsg("✅ Login Successful");

      setTimeout(() => {

        // FARMER
        if (data.user.role === "farmer") {
          window.location.href = "/dashboard";
        }

        // CUSTOMER
        else {
          window.location.href = "/customer";
        }

      }, 1000);

    } catch (err) {
      console.log(err);
      setMsg("❌ Backend not running");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>

      <div style={styles.overlay}></div>

      <div style={styles.container}>

        {/* LEFT SIDE */}
        <div style={styles.left}>

          <h1 style={styles.logo}>
            🌿 AgroConnect
          </h1>

          <p style={styles.tagline}>
            Smart Farmer Marketplace <br />
            Buy Fresh • Sell Easy • Grow Faster
          </p>

          <div style={styles.boxRow}>

            <div style={styles.infoBox}>
              <h2>2500+</h2>
              <p>Farmers</p>
            </div>

            <div style={styles.infoBox}>
              <h2>12000+</h2>
              <p>Customers</p>
            </div>

            <div style={styles.infoBox}>
              <h2>98%</h2>
              <p>Trusted</p>
            </div>

          </div>

          <p style={styles.quote}>
            “Connecting farmers directly with customers.”
          </p>

        </div>

        {/* RIGHT SIDE */}
        <div style={styles.right}>

          <div style={styles.card}>

            <h2 style={styles.title}>
              Welcome Back 👋
            </h2>

            <p style={styles.subtitle}>
              Login to continue
            </p>

            {msg && (
              <div style={styles.message}>
                {msg}
              </div>
            )}

            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              style={styles.input}
            />

            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              style={styles.input}
            />

            <button
              onClick={handleLogin}
              disabled={loading}
              style={styles.button}
            >
              {loading
                ? "Logging in..."
                : "Login →"}
            </button>

            <p style={styles.footer}>
              Don’t have an account?{" "}

              <span
                style={styles.link}
                onClick={() =>
                  (window.location.href =
                    "/register")
                }
              >
                Register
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
    fontFamily: "Arial",
  },

  overlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    background: "rgba(0,0,0,0.55)",
    top: 0,
    left: 0,
  },

  container: {
    position: "relative",
    zIndex: 2,
    width: "90%",
    maxWidth: "1100px",
    height: "600px",
    display: "flex",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    background: "rgba(255,255,255,0.1)",
    backdropFilter: "blur(10px)",
  },

  left: {
    flex: 1,
    padding: "50px",
    color: "white",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  logo: {
    fontSize: "45px",
    marginBottom: "20px",
    fontWeight: "bold",
  },

  tagline: {
    fontSize: "18px",
    lineHeight: "1.8",
    marginBottom: "30px",
  },

  boxRow: {
    display: "flex",
    gap: "15px",
    marginBottom: "30px",
  },

  infoBox: {
    background: "rgba(255,255,255,0.15)",
    padding: "15px",
    borderRadius: "12px",
    textAlign: "center",
    flex: 1,
  },

  quote: {
    fontStyle: "italic",
    opacity: 0.9,
  },

  right: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "30px",
  },

  card: {
    width: "100%",
    maxWidth: "400px",
    background: "rgba(255,255,255,0.95)",
    padding: "35px",
    borderRadius: "18px",
  },

  title: {
    fontSize: "30px",
    marginBottom: "5px",
    fontWeight: "bold",
  },

  subtitle: {
    color: "#666",
    marginBottom: "20px",
  },

  message: {
    background: "#eef",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "15px",
    textAlign: "center",
  },

  input: {
    width: "100%",
    padding: "14px",
    marginBottom: "15px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    fontSize: "16px",
  },

  button: {
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "10px",
    background:
      "linear-gradient(135deg,#2d6a4f,#40916c)",
    color: "white",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  footer: {
    marginTop: "18px",
    textAlign: "center",
  },

  link: {
    color: "#2d6a4f",
    fontWeight: "bold",
    cursor: "pointer",
  },
};