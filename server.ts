import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("users.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fullName TEXT,
    nationalId TEXT UNIQUE,
    address TEXT,
    job TEXT,
    religion TEXT,
    maritalStatus TEXT,
    expiryDate TEXT,
    issuingOffice TEXT,
    birthDate TEXT,
    gender TEXT,
    frontImage TEXT,
    backImage TEXT,
    selfieImage TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Add missing columns if they don't exist
const tableInfo = db.prepare("PRAGMA table_info(users)").all() as any[];
const columnNames = tableInfo.map(c => c.name);

if (!columnNames.includes('phoneNumber')) {
  db.exec("ALTER TABLE users ADD COLUMN phoneNumber TEXT");
}
if (!columnNames.includes('password')) {
  db.exec("ALTER TABLE users ADD COLUMN password TEXT");
}

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userNationalId TEXT,
    trainName TEXT,
    fromStation TEXT,
    toStation TEXT,
    departureTime TEXT,
    arrivalTime TEXT,
    price TEXT,
    status TEXT,
    bookingDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userNationalId) REFERENCES users(nationalId)
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post("/api/users", (req, res) => {
    const {
      fullName,
      nationalId,
      address,
      job,
      religion,
      maritalStatus,
      expiryDate,
      issuingOffice,
      birthDate,
      gender,
      frontImage,
      backImage,
      selfieImage,
      phoneNumber,
      password
    } = req.body;

    try {
      const stmt = db.prepare(`
        INSERT INTO users (
          fullName, nationalId, address, job, religion, maritalStatus, 
          expiryDate, issuingOffice, birthDate, gender, 
          frontImage, backImage, selfieImage, phoneNumber, password
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = stmt.run(
        fullName, nationalId, address, job, religion, maritalStatus,
        expiryDate, issuingOffice, birthDate, gender,
        frontImage, backImage, selfieImage, phoneNumber, password
      );

      res.status(201).json({ id: result.lastInsertRowid, status: "success" });
    } catch (error: any) {
      console.error("Database error:", error);
      if (error.message.includes("UNIQUE constraint failed")) {
        res.status(400).json({ error: "الرقم القومي مسجل مسبقاً" });
      } else {
        res.status(500).json({ error: "فشل حفظ البيانات في قاعدة البيانات" });
      }
    }
  });

  app.get("/api/users/:nationalId", (req, res) => {
    const { nationalId } = req.params;
    const user = db.prepare("SELECT * FROM users WHERE nationalId = ?").get(nationalId);
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ error: "المستخدم غير موجود" });
    }
  });

  // Login endpoint
  app.post("/api/login", (req, res) => {
    const { nationalId, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE nationalId = ? AND password = ?").get(nationalId, password);
    if (user) {
      res.json({ status: "success", nationalId: user.nationalId });
    } else {
      res.status(401).json({ error: "الرقم القومي أو كلمة المرور غير صحيحة" });
    }
  });

  // Password recovery endpoint
  app.get("/api/recover-password/:nationalId", (req, res) => {
    const { nationalId } = req.params;
    const user = db.prepare("SELECT password FROM users WHERE nationalId = ?").get(nationalId);
    if (user) {
      res.json({ password: user.password });
    } else {
      res.status(404).json({ error: "الرقم القومي غير مسجل لدينا" });
    }
  });

  app.get("/api/bookings/:nationalId", (req, res) => {
    const { nationalId } = req.params;
    const bookings = db.prepare("SELECT * FROM bookings WHERE userNationalId = ? ORDER BY bookingDate DESC").all(nationalId);
    res.json(bookings);
  });

  // Helper to add mock bookings for demo
  app.post("/api/mock-bookings", (req, res) => {
    const { nationalId } = req.body;
    const mockBookings = [
      { train: "تالجو 2030", from: "القاهرة", to: "الإسكندرية", dep: "08:00", arr: "10:30", price: "150", status: "مؤكد" },
      { train: "قطار النوم 84", from: "القاهرة", to: "أسوان", dep: "20:00", arr: "08:00", price: "450", status: "مكتمل" }
    ];

    const stmt = db.prepare(`
      INSERT INTO bookings (userNationalId, trainName, fromStation, toStation, departureTime, arrivalTime, price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const b of mockBookings) {
      stmt.run(nationalId, b.train, b.from, b.to, b.dep, b.arr, b.price, b.status);
    }

    res.json({ status: "success" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
