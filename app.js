const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql");
const multer = require("multer");
const path = require("path");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("views"));
app.use("/uploads", express.static("uploads")); // to access images

// ================= DB CONNECTION =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "dheeraj1122", // put your MySQL password
  database: "garage_db"
});

db.connect(err => {
  if (err) throw err;
  console.log("MySQL Connected");
});

// ================= MULTER SETUP =================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// ================= ROUTES =================

// Home page
app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

// Add customer + image
app.post("/add", upload.single("image"), (req, res) => {
  const { name, vehicle } = req.body;
  const image = req.file.filename;

  const sql = "INSERT INTO customers (name, vehicle, image) VALUES (?, ?, ?)";
  db.query(sql, [name, vehicle, image], (err) => {
    if (err) throw err;

    res.send(`
      <h2>Data + Image saved successfully!</h2>
      <p>Name: ${name}</p>
      <p>Vehicle: ${vehicle}</p>
      <img src="/uploads/${image}" width="200"/>
      <br><br>
      <a href="/">Go Back</a>
    `);
  });
});

// ================= SERVER =================
app.listen(3000, () => {
  console.log("Server running on port 3000");
});