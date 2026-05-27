// src/pages/AdminDashboard.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [msg, setMsg] = useState("");
  const [activeTab, setActiveTab] = useState("prices"); // prices, users, products

  // ===== PRICE FORM =====
  const [crop, setCrop] = useState("");
  const [district, setDistrict] = useState("");
  const [price, setPrice] = useState("");
  const [editingPriceId, setEditingPriceId] = useState(null);

  // ===== USER FORM =====
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userRole, setUserRole] = useState("farmer");
  const [userDistrict, setUserDistrict] = useState("");

  // ===== DATA LISTS =====
  const [prices, setPrices] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);

  // ===== SEARCH =====
  const [searchUser, setSearchUser] = useState("");
  const [searchProduct, setSearchProduct] = useState("");

  const navigate = useNavigate();

  const toTitleCase = (value) =>
    value
      .trim()
      .toLowerCase()
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ");

  // ==========================
  // CHECK ADMIN LOGIN
  // ==========================
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
    } else {
      fetchPrices();
      fetchProducts();
      fetchUsers();
    }
  }, []);

  // ==========================
  // FETCH ALL PRICES
  // ==========================
  const fetchPrices = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get("http://localhost:5000/api/admin/prices", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPrices(res.data);
    } catch (err) {
      console.log("Price fetch error:", err);
    }
  };

  // ==========================
  // FETCH ALL PRODUCTS
  // ==========================
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products");
      setProducts(res.data);
    } catch (err) {
      console.log("Product fetch error:", err);
    }
  };

  // ==========================
  // FETCH ALL USERS
  // ==========================
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get("http://localhost:5000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.log("User fetch error:", err);
    }
  };

  // ==========================
  // LOGOUT
  // ==========================
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  // ==========================
  // ADD/UPDATE PRICE
  // ==========================
  const handleAddPrice = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!crop || !district || !price) {
      setMsg("❌ Please fill all fields");
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      
      if (editingPriceId) {
        // Update existing price
        await axios.put(
          `http://localhost:5000/api/admin/prices/${editingPriceId}`,
          {
            crop: toTitleCase(crop),
            district: toTitleCase(district),
            price_per_quintal: parseFloat(price)
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMsg("✅ Price updated successfully");
        setEditingPriceId(null);
      } else {
        // Check if already exists
        const exists = prices.find(
          (p) =>
            p.crop.toLowerCase() === crop.toLowerCase() &&
            p.district.toLowerCase() === district.toLowerCase()
        );

        if (exists) {
          setMsg("⚠️ Price already exists for this crop and district");
          return;
        }

        // Add new price
        await axios.post(
          "http://localhost:5000/api/admin/prices",
          {
            crop: toTitleCase(crop),
            district: toTitleCase(district),
            price_per_quintal: parseFloat(price)
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMsg("✅ Price added successfully");
      }

      setCrop("");
      
      setPrice("");
      fetchPrices();
    } catch (err) {
      setMsg("❌ Error: " + (err.response?.data?.message || err.message));
    }
  };

  // ==========================
  // EDIT PRICE
  // ==========================
  const handleEditPrice = (priceObj) => {
    setCrop(priceObj.crop);
    setDistrict(priceObj.district);
    setPrice(priceObj.price_per_quintal);
    setEditingPriceId(priceObj.id);
  };

  // ==========================
  // CANCEL EDIT PRICE
  // ==========================
  const handleCancelEdit = () => {
    setCrop("");
    setDistrict("");
    setPrice("");
    setEditingPriceId(null);
  };

  // ==========================
  // DELETE PRICE
  // ==========================
  const handleDeletePrice = async (id) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`http://localhost:5000/api/admin/prices/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("✅ Price deleted successfully");
      fetchPrices();
    } catch (err) {
      setMsg("❌ Error deleting price");
    }
  };

  // ==========================
  // ADD USER (FARMER/CONSUMER)
  // ==========================
  const handleAddUser = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!userName || !userEmail || !userPassword || !userPhone || !userRole) {
      setMsg("❌ Please fill all fields");
      return;
    }

    if (userPhone.length !== 10 || !/^\d+$/.test(userPhone)) {
      setMsg("❌ Phone number must be exactly 10 digits");
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      await axios.post(
        "http://localhost:5000/api/admin/users",
        {
          name: userName,
          email: userEmail,
          password: userPassword,
          phone: userPhone,
          role: userRole,
          district: userDistrict
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMsg(`✅ ${userRole.charAt(0).toUpperCase() + userRole.slice(1)} added successfully`);
      setUserName("");
      setUserEmail("");
      setUserPassword("");
      setUserPhone("");
      setUserRole("farmer");
      setUserDistrict("");
      fetchUsers();
    } catch (err) {
      setMsg("❌ Error: " + (err.response?.data?.message || err.message));
    }
  };

  // ==========================
  // DELETE USER / FARMER / CONSUMER
  // ==========================
  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("✅ User deleted successfully");
      fetchUsers();
    } catch (err) {
      setMsg("❌ Error deleting user");
    }
  };

  // ==========================
  // DELETE PRODUCT
  // ==========================
  const handleDeleteProduct = async (id) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`http://localhost:5000/api/admin/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("✅ Product deleted successfully");
      fetchProducts();
    } catch (err) {
      setMsg("❌ Error deleting product");
    }
  };

  // ==========================
  // FILTER SEARCH
  // ==========================
  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchUser.toLowerCase())
  );

  const filteredProducts = products.filter((p) =>
    p.crop.toLowerCase().includes(searchProduct.toLowerCase())
  );

  // ==========================
  // STYLES
  // ==========================
  const tabButtonStyle = (isActive) => ({
    padding: "12px 20px",
    marginRight: "10px",
    background: isActive ? "#4CAF50" : "#ddd",
    color: isActive ? "white" : "black",
    border: "none",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold",
    borderRadius: "4px"
  });

  const containerStyle = {
    padding: "30px",
    maxWidth: "1400px",
    margin: "0 auto",
    fontFamily: "Arial, sans-serif"
  };

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px"
  };

  const tabContentStyle = {
    marginTop: "20px",
    padding: "20px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9"
  };

  const formStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "10px",
    marginBottom: "20px"
  };

  const inputStyle = {
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "14px"
  };

  const buttonStyle = (color) => ({
    padding: "10px 15px",
    background: color,
    color: "white",
    border: "none",
    cursor: "pointer",
    borderRadius: "4px",
    fontSize: "14px",
    fontWeight: "bold"
  });

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "15px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  };

  const thStyle = {
    background: "#4CAF50",
    color: "white",
    padding: "12px",
    textAlign: "left",
    fontWeight: "bold"
  };

  const tdStyle = {
    padding: "12px",
    borderBottom: "1px solid #ddd"
  };

  const msgStyle = {
    textAlign: "center",
    fontWeight: "bold",
    padding: "15px",
    marginBottom: "20px",
    borderRadius: "4px",
    background: msg.includes("✅") ? "#d4edda" : msg.includes("⚠️") ? "#fff3cd" : "#f8d7da",
    color: msg.includes("✅") ? "#155724" : msg.includes("⚠️") ? "#856404" : "#721c24"
  };

  return (
    <div style={containerStyle}>
      {/* HEADER */}
      <div style={headerStyle}>
        <h1>👨‍💼 Admin Dashboard</h1>
        <button onClick={handleLogout} style={buttonStyle("red")}>
          Logout
        </button>
      </div>

      {/* MESSAGE */}
      {msg && <div style={msgStyle}>{msg}</div>}

      {/* TABS */}
      <div style={{ marginBottom: "20px" }}>
        <button
          style={tabButtonStyle(activeTab === "prices")}
          onClick={() => setActiveTab("prices")}
        >
          💰 Price Management
        </button>
        <button
          style={tabButtonStyle(activeTab === "users")}
          onClick={() => setActiveTab("users")}
        >
          👥 Users Management
        </button>
        <button
          style={tabButtonStyle(activeTab === "products")}
          onClick={() => setActiveTab("products")}
        >
          🛒 Products Management
        </button>
      </div>

      {/* ================= PRICES TAB ================= */}
      {activeTab === "prices" && (
        <div style={tabContentStyle}>
          <h3>💰 {editingPriceId ? "Update" : "Add"} Crop Price</h3>

          <form onSubmit={handleAddPrice}>
            <div style={formStyle}>
              <input
                type="text"
                placeholder="Crop Name"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                style={inputStyle}
              />

              <input
                type="text"
                placeholder="District"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                style={inputStyle}
              />

              <input
                type="number"
                placeholder="Price Per Quintal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                style={inputStyle}
              />

              <div>
                <button
                  type="submit"
                  style={buttonStyle("#4CAF50")}
                >
                  {editingPriceId ? "Update Price" : "Add Price"}
                </button>
                {editingPriceId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    style={{ ...buttonStyle("#FF9800"), marginLeft: "10px" }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <h3 style={{ marginTop: "20px" }}>📌 Admin Prices List</h3>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Crop</th>
                <th style={thStyle}>District</th>
                <th style={thStyle}>Price/Quintal</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {prices.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ ...tdStyle, textAlign: "center" }}>
                    No Prices Found
                  </td>
                </tr>
              ) : (
                prices.map((p) => (
                  <tr key={p.id}>
                    <td style={tdStyle}>{p.id}</td>
                    <td style={tdStyle}>{p.crop}</td>
                    <td style={tdStyle}>{p.district}</td>
                    <td style={tdStyle}>₹{p.price_per_quintal.toFixed(2)}</td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => handleEditPrice(p)}
                        style={{ ...buttonStyle("#FFC107"), marginRight: "5px" }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePrice(p.id)}
                        style={buttonStyle("#f44336")}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= USERS TAB ================= */}
      {activeTab === "users" && (
        <div style={tabContentStyle}>
          <h3>➕ Add New User</h3>

          <form onSubmit={handleAddUser}>
            <div style={formStyle}>
              <input
                type="text"
                placeholder="Full Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                style={inputStyle}
              />

              <input
                type="email"
                placeholder="Email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                style={inputStyle}
              />

              <input
                type="password"
                placeholder="Password"
                value={userPassword}
                onChange={(e) => setUserPassword(e.target.value)}
                style={inputStyle}
              />

              <input
                type="text"
                placeholder="Phone (10 digits)"
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                style={inputStyle}
              />

              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                style={inputStyle}
              >
                <option value="farmer">Farmer</option>
                <option value="consumer">Consumer</option>
              </select>

              <input
                type="text"
                placeholder="District"
                value={userDistrict}
                onChange={(e) => setUserDistrict(e.target.value)}
                style={inputStyle}
              />

              <button type="submit" style={buttonStyle("#4CAF50")}>
                Add User
              </button>
            </div>
          </form>

          <h3 style={{ marginTop: "20px" }}>👥 Users & Farmers List</h3>

          <input
            type="text"
            placeholder="Search by Name..."
            value={searchUser}
            onChange={(e) => setSearchUser(e.target.value)}
            style={{ ...inputStyle, width: "300px", marginBottom: "15px" }}
          />

          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Phone</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>District</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ ...tdStyle, textAlign: "center" }}>
                    No Users Found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={tdStyle}>{u.id}</td>
                    <td style={tdStyle}>{u.name}</td>
                    <td style={tdStyle}>{u.email}</td>
                    <td style={tdStyle}>{u.phone}</td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          padding: "4px 8px",
                          background: u.role === "farmer" ? "#AED581" : "#81D4FA",
                          borderRadius: "4px",
                          fontSize: "12px",
                          fontWeight: "bold"
                        }}
                      >
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td style={tdStyle}>{u.district}</td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        style={buttonStyle("#f44336")}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= PRODUCTS TAB ================= */}
      {activeTab === "products" && (
        <div style={tabContentStyle}>
          <h3>🛒 Products List (Manage & Delete)</h3>

          <input
            type="text"
            placeholder="Search by Crop..."
            value={searchProduct}
            onChange={(e) => setSearchProduct(e.target.value)}
            style={{ ...inputStyle, width: "300px", marginBottom: "15px" }}
          />

          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Crop</th>
                <th style={thStyle}>Price</th>
                <th style={thStyle}>Qty</th>
                <th style={thStyle}>District</th>
                <th style={thStyle}>Farmer</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ ...tdStyle, textAlign: "center" }}>
                    No Products Found
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p._id}>
                    <td style={tdStyle}>{p._id}</td>
                    <td style={tdStyle}>{p.crop}</td>
                    <td style={tdStyle}>₹{p.price.toFixed(2)}</td>
                    <td style={tdStyle}>{p.qty}</td>
                    <td style={tdStyle}>{p.district}</td>
                    <td style={tdStyle}>{p.farmerId?.name}</td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => handleDeleteProduct(p._id)}
                        style={buttonStyle("#f44336")}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;