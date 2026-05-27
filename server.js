const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

// CREATE DB FILE
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) {
    console.log("DB Error:", err.message);
  } else {
    console.log("✅ Database connected");
  }
});

// CREATE TABLES
db.run(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT
)
`);

db.run(`
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  price REAL,
  qty REAL
)
`);

// TEST API
app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// VIEW USERS
app.get("/users", (req, res) => {
  db.all("SELECT * FROM users", [], (err, rows) => {
    res.json(rows);
  });
});

// START SERVER
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});