import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Dashboard from "./pages/FarmerDashboard";
import AddProduct from "./pages/AddProduct";
import FarmerEarnings from "./pages/FarmerEarnings";
import CustomerProducts from "./pages/CustomerProducts";
import Cart from "./pages/Cart";
import Payment from "./pages/Payment";
import Tracking from "./pages/Tracking";
import PricePrediction from "./pages/priceprediction";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Default */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        {/* Farmer */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-product" element={<AddProduct />} />
        <Route path="/earnings" element={<FarmerEarnings />} />

        {/* Customer */}
        <Route path="/customer" element={<CustomerProducts />} />

        {/* Cart */}
        <Route path="/cart" element={<Cart />} />

        {/* Payment */}
        <Route path="/payment" element={<Payment />} />

        {/* Tracking */}
        <Route path="/tracking" element={<Tracking />} />

        <Route path="/predict-price" element={<PricePrediction />} />

        {/* Wrong Route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}