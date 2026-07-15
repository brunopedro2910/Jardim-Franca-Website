const crypto = require("crypto");
const express = require("express");
const fs = require("fs");
const mysql = require("mysql2/promise");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.trim() && !line.trim().startsWith("#"))
    .forEach((line) => {
      const separator = line.indexOf("=");
      if (separator === -1) return;
      const key = line.slice(0, separator).trim();
      const value = line.slice(separator + 1).trim();
      if (key && process.env[key] === undefined) process.env[key] = value;
    });
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
const AUTH_SECRET = process.env.AUTH_SECRET || "change-this-secret-before-production";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "jardim_user",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "jardim_franca",
  waitForConnections: true,
  connectionLimit: 10,
});

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  return next();
});
app.use(express.static(path.join(__dirname, "..")));

function cleanString(value) {
  return String(value || "").trim();
}

const LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 160,
  phoneDigitsMax: 15,
  guestsMin: 150,
  guestsMax: 600,
  eventTypeMin: 3,
  eventTypeMax: 80,
  subjectMin: 3,
  subjectMax: 100,
  messageMin: 10,
  messageMax: 1000,
  adminNotesMax: 800,
  passwordMin: 6,
  passwordMax: 72,
};

function hasLength(value, min, max) {
  const text = cleanString(value);
  return text.length >= min && text.length <= max;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");
  return `pbkdf2$100000$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash) return { valid: false, needsRehash: false };
  if (!storedHash.startsWith("pbkdf2$")) {
    return { valid: password === storedHash, needsRehash: password === storedHash };
  }

  const [, iterations, salt, hash] = storedHash.split("$");
  const candidate = crypto.pbkdf2Sync(password, salt, Number(iterations), 32, "sha256").toString("hex");
  return {
    valid: crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(hash, "hex")),
    needsRehash: false,
  };
}

function signToken(user) {
  const payload = {
    id: user.id,
    name: user.full_name,
    email: user.email,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 8,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto.createHmac("sha256", AUTH_SECRET).update(body).digest("base64url");
  return `${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [body, signature] = token.split(".");
  const expected = crypto.createHmac("sha256", AUTH_SECRET).update(body).digest("base64url");
  if (signature.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

async function authRequired(req, res, next) {
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const payload = verifyToken(token);
  if (!payload) return res.status(401).json({ message: "Login required." });

  const [rows] = await pool.query("SELECT id, full_name, email, phone, role FROM users WHERE id = ?", [payload.id]);
  if (!rows.length) return res.status(401).json({ message: "Invalid session." });
  req.user = rows[0];
  return next();
}

function adminRequired(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin only." });
  return next();
}

function userDto(user) {
  return {
    id: user.id,
    name: user.full_name,
    email: user.email,
    phone: user.phone || "",
    role: user.role,
  };
}

function isValidPersonName(value) {
  const name = cleanString(value).replace(/\s+/g, " ");
  return new RegExp(`^[A-Za-z\\u00C0-\\u017F\\s'.-]{${LIMITS.nameMin},${LIMITS.nameMax}}$`).test(name);
}

function normalizePhone(value) {
  const raw = cleanString(value).replace(/[^\d+]/g, "");
  const digits = raw.replace(/\+/g, "").slice(0, LIMITS.phoneDigitsMax);
  return raw.startsWith("+") ? `+${digits}` : digits;
}

function isValidInternationalPhone(value) {
  const phone = normalizePhone(value);
  if (!/^\+?[1-9]\d{6,14}$/.test(phone)) return false;
  return !/^(\+?)(\d)\2+$/.test(phone);
}

function isValidEmail(value) {
  const email = cleanString(value).toLowerCase();
  const blockedDomains = new Set(["example.com", "example.org", "example.net", "test.com", "mailinator.com"]);
  if (email.length > LIMITS.emailMax) return false;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) return false;
  if (email.includes("..")) return false;

  const domain = email.split("@")[1];
  const labels = domain.split(".");
  const tld = labels.at(-1);
  if (blockedDomains.has(domain)) return false;
  if (!/^[a-z]{2,24}$/i.test(tld)) return false;
  return labels.every((label) => label.length >= 2 && label.length <= 63 && !label.startsWith("-") && !label.endsWith("-"));
}

function isValidGuestCount(value) {
  const guests = Number(value);
  return Number.isInteger(guests) && guests >= LIMITS.guestsMin && guests <= LIMITS.guestsMax;
}

function toDateOnly(value) {
  if (value instanceof Date) {
    return [
      value.getFullYear(),
      String(value.getMonth() + 1).padStart(2, "0"),
      String(value.getDate()).padStart(2, "0"),
    ].join("-");
  }
  return String(value || "").slice(0, 10);
}

function bookingDto(row) {
  return {
    id: String(row.id),
    name: row.full_name,
    email: row.email,
    phone: row.phone,
    eventDate: toDateOnly(row.event_date),
    eventType: row.event_type,
    guests: row.guests,
    packageValue: row.package_key,
    packageName: row.package_label,
    packagePriceAoa: Number(row.total_aoa || 0),
    extras: [],
    message: row.notes || "",
    adminNotes: row.admin_notes || "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

function contactMessageDto(row) {
  return {
    id: String(row.id),
    name: row.full_name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    createdAt: row.created_at,
  };
}

function validateFutureDate(dateValue) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const requested = new Date(`${dateValue}T00:00:00`);
  return requested >= today;
}

async function dateIsUnavailable(dateValue) {
  const [blocks] = await pool.query("SELECT id FROM availability_blocks WHERE block_date = ?", [dateValue]);
  if (blocks.length) return true;

  const [bookings] = await pool.query(
    "SELECT id FROM bookings WHERE event_date = ? AND status IN ('confirmed', 'deposit_paid')",
    [dateValue],
  );
  return bookings.length > 0;
}

async function dateHasConfirmedBooking(dateValue, excludedBookingId = null) {
  const params = [dateValue];
  let sql = "SELECT id FROM bookings WHERE event_date = ? AND status IN ('confirmed', 'deposit_paid')";
  if (excludedBookingId) {
    sql += " AND id <> ?";
    params.push(excludedBookingId);
  }
  const [rows] = await pool.query(sql, params);
  return rows.length > 0;
}

app.get("/api/health", async (req, res) => {
  await pool.query("SELECT 1");
  res.json({ ok: true });
});

app.post("/api/auth/register", async (req, res) => {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const phone = normalizePhone(req.body.phone);
  const password = String(req.body.password || "");
  if (!isValidPersonName(name)) return res.status(400).json({ message: "Invalid name." });
  if (!isValidEmail(email)) return res.status(400).json({ message: "Invalid email." });
  if (!isValidInternationalPhone(phone)) return res.status(400).json({ message: "Invalid phone." });
  if (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax) {
    return res.status(400).json({ message: "Password must have between 6 and 72 characters." });
  }

  try {
    await pool.query(
      "INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'client')",
      [name, email, phone, hashPassword(password)],
    );
    res.status(201).json({ message: "Account created." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "Email already registered." });
    throw error;
  }
});

app.post("/api/auth/login", async (req, res) => {
  const email = cleanString(req.body.email).toLowerCase();
  const password = String(req.body.password || "");
  const [rows] = await pool.query("SELECT id, full_name, email, phone, password_hash, role FROM users WHERE email = ?", [email]);
  const user = rows[0];
  const result = user ? verifyPassword(password, user.password_hash) : { valid: false };

  if (!user || !result.valid) return res.status(401).json({ message: "Incorrect email or password." });

  if (result.needsRehash) {
    await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(password), user.id]);
  }

  res.json({ user: userDto(user), token: signToken(user) });
});

app.get("/api/auth/me", authRequired, (req, res) => {
  res.json({ user: userDto(req.user) });
});

app.get("/api/bookings", authRequired, async (req, res) => {
  const params = [];
  let sql = "SELECT * FROM bookings";
  if (req.user.role !== "admin") {
    sql += " WHERE email = ?";
    params.push(req.user.email);
  }
  sql += " ORDER BY created_at DESC";
  const [rows] = await pool.query(sql, params);
  res.json({ bookings: rows.map(bookingDto) });
});

app.post("/api/bookings", authRequired, async (req, res) => {
  const name = cleanString(req.body.name);
  const phone = cleanString(req.body.phone).replace(/\s+/g, "");
  const eventDate = cleanString(req.body.eventDate);
  const eventType = cleanString(req.body.eventType);
  const guests = Number(req.body.guests);
  const packageKey = cleanString(req.body.packageValue || req.body.packageName || "custom");
  const packageName = cleanString(req.body.packageName || "Orcamento personalizado");
  const packagePriceAoa = Number(req.body.packagePriceAoa || 0);
  const message = cleanString(req.body.message);
  const extras = Array.isArray(req.body.extras) ? req.body.extras.map(cleanString).filter(Boolean) : [];
  const notes = [message, extras.length ? `Extras: ${extras.join(", ")}` : ""].filter(Boolean).join("\n");
  if (!isValidPersonName(name)) return res.status(400).json({ message: "Invalid name." });
  if (!isValidInternationalPhone(phone)) return res.status(400).json({ message: "Invalid phone." });
  if (!validateFutureDate(eventDate)) return res.status(400).json({ message: "Date must be today or later." });
  if (!hasLength(eventType, LIMITS.eventTypeMin, LIMITS.eventTypeMax) || !isValidGuestCount(guests)) {
    return res.status(400).json({ message: "Invalid event details." });
  }
  if (message && !hasLength(message, 0, LIMITS.messageMax)) return res.status(400).json({ message: "Message is too long." });
  if (await dateIsUnavailable(eventDate)) return res.status(409).json({ message: "Date unavailable." });

  const [result] = await pool.query(
    `INSERT INTO bookings
      (user_id, full_name, email, phone, event_date, event_type, guests, package_key, package_label, total_aoa, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
    [req.user.id, name, req.user.email, phone, eventDate, eventType, guests, packageKey, packageName, packagePriceAoa, notes],
  );

  const [rows] = await pool.query("SELECT * FROM bookings WHERE id = ?", [result.insertId]);
  res.status(201).json({ booking: bookingDto(rows[0]) });
});

app.patch("/api/bookings/:id/status", authRequired, adminRequired, async (req, res) => {
  const status = cleanString(req.body.status);
  if (!["pending", "confirmed", "deposit_paid", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "Invalid status." });
  }

  if (["confirmed", "deposit_paid"].includes(status)) {
    const [bookingRows] = await pool.query("SELECT event_date FROM bookings WHERE id = ?", [req.params.id]);
    if (!bookingRows.length) return res.status(404).json({ message: "Booking not found." });
    const eventDate = toDateOnly(bookingRows[0].event_date);
    if (await dateHasConfirmedBooking(eventDate, req.params.id)) {
      return res.status(409).json({ message: "Another booking is already confirmed for this date." });
    }
  }

  await pool.query("UPDATE bookings SET status = ? WHERE id = ?", [status, req.params.id]);
  const [rows] = await pool.query("SELECT * FROM bookings WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: "Booking not found." });
  res.json({ booking: bookingDto(rows[0]) });
});

app.patch("/api/bookings/:id", authRequired, adminRequired, async (req, res) => {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const phone = normalizePhone(req.body.phone);
  const eventDate = cleanString(req.body.eventDate);
  const eventType = cleanString(req.body.eventType);
  const guests = Number(req.body.guests);
  const packageKey = cleanString(req.body.packageValue || "custom");
  const packageName = cleanString(req.body.packageName || "Orcamento personalizado");
  const packagePriceAoa = Number(req.body.packagePriceAoa || 0);
  const message = cleanString(req.body.message);
  const adminNotes = cleanString(req.body.adminNotes);
  const status = cleanString(req.body.status || "pending");

  if (!isValidPersonName(name)) return res.status(400).json({ message: "Invalid name." });
  if (!isValidEmail(email)) return res.status(400).json({ message: "Invalid email." });
  if (!isValidInternationalPhone(phone)) return res.status(400).json({ message: "Invalid phone." });
  if (!validateFutureDate(eventDate)) return res.status(400).json({ message: "Date must be today or later." });
  if (!hasLength(eventType, LIMITS.eventTypeMin, LIMITS.eventTypeMax) || !isValidGuestCount(guests)) {
    return res.status(400).json({ message: "Invalid event details." });
  }
  if (message && !hasLength(message, 0, LIMITS.messageMax)) return res.status(400).json({ message: "Message is too long." });
  if (adminNotes && !hasLength(adminNotes, 0, LIMITS.adminNotesMax)) return res.status(400).json({ message: "Admin notes are too long." });
  if (!["pending", "confirmed", "deposit_paid", "cancelled"].includes(status)) {
    return res.status(400).json({ message: "Invalid status." });
  }
  if (["confirmed", "deposit_paid"].includes(status) && await dateHasConfirmedBooking(eventDate, req.params.id)) {
    return res.status(409).json({ message: "Another booking is already confirmed for this date." });
  }

  const [result] = await pool.query(
    `UPDATE bookings
     SET full_name = ?, email = ?, phone = ?, event_date = ?, event_type = ?, guests = ?,
         package_key = ?, package_label = ?, total_aoa = ?, status = ?, notes = ?, admin_notes = ?
     WHERE id = ?`,
    [name, email, phone, eventDate, eventType, guests, packageKey, packageName, packagePriceAoa, status, message, adminNotes, req.params.id],
  );
  if (!result.affectedRows) return res.status(404).json({ message: "Booking not found." });

  const [rows] = await pool.query("SELECT * FROM bookings WHERE id = ?", [req.params.id]);
  res.json({ booking: bookingDto(rows[0]) });
});

app.delete("/api/bookings/:id", authRequired, adminRequired, async (req, res) => {
  const [result] = await pool.query("DELETE FROM bookings WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: "Booking not found." });
  res.json({ ok: true });
});

app.delete("/api/bookings", authRequired, adminRequired, async (req, res) => {
  await pool.query("DELETE FROM bookings");
  res.json({ ok: true });
});

app.get("/api/availability", async (req, res) => {
  const [blocks] = await pool.query("SELECT block_date, reason FROM availability_blocks ORDER BY block_date ASC");
  const [bookings] = await pool.query(
    "SELECT event_date, full_name FROM bookings WHERE status IN ('confirmed', 'deposit_paid') ORDER BY event_date ASC",
  );

  res.json({
    blocks: blocks.map((block) => ({
      date: toDateOnly(block.block_date),
      reason: block.reason || "Bloqueado pelo admin",
    })),
    bookingDates: bookings.map((booking) => ({
      date: toDateOnly(booking.event_date),
      name: booking.full_name,
    })),
  });
});

app.post("/api/availability/toggle", authRequired, adminRequired, async (req, res) => {
  const dateValue = cleanString(req.body.date);
  if (!validateFutureDate(dateValue)) return res.status(400).json({ message: "Invalid date." });

  const [confirmed] = await pool.query(
    "SELECT id FROM bookings WHERE event_date = ? AND status IN ('confirmed', 'deposit_paid')",
    [dateValue],
  );
  if (confirmed.length) return res.status(409).json({ message: "Date has a confirmed booking." });

  const [existing] = await pool.query("SELECT id FROM availability_blocks WHERE block_date = ?", [dateValue]);
  if (existing.length) {
    await pool.query("DELETE FROM availability_blocks WHERE block_date = ?", [dateValue]);
  } else {
    await pool.query(
      "INSERT INTO availability_blocks (block_date, reason, created_by) VALUES (?, ?, ?)",
      [dateValue, "Bloqueado pelo admin", req.user.id],
    );
  }

  const [blocks] = await pool.query("SELECT block_date, reason FROM availability_blocks ORDER BY block_date ASC");
  res.json({
    blocks: blocks.map((block) => ({
      date: toDateOnly(block.block_date),
      reason: block.reason || "Bloqueado pelo admin",
    })),
  });
});

app.post("/api/contact", async (req, res) => {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const subject = cleanString(req.body.subject);
  const message = cleanString(req.body.message);
  if (!isValidPersonName(name)) return res.status(400).json({ message: "Invalid name." });
  if (!isValidEmail(email)) return res.status(400).json({ message: "Invalid email." });
  if (!hasLength(subject, LIMITS.subjectMin, LIMITS.subjectMax) || !hasLength(message, LIMITS.messageMin, LIMITS.messageMax)) {
    return res.status(400).json({ message: "Subject and message are required." });
  }

  await pool.query(
    "INSERT INTO contact_messages (full_name, email, subject, message) VALUES (?, ?, ?, ?)",
    [name, email, subject, message],
  );
  res.status(201).json({ message: "Message saved." });
});

app.get("/api/contact-messages", authRequired, adminRequired, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM contact_messages ORDER BY created_at DESC");
  res.json({ messages: rows.map(contactMessageDto) });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Server error. Check the backend terminal." });
});

async function ensureDatabaseShape() {
  const additions = [
    "ALTER TABLE users ADD COLUMN phone VARCHAR(30) NULL AFTER email",
    "ALTER TABLE bookings ADD COLUMN admin_notes TEXT NULL AFTER notes",
    "ALTER TABLE bookings ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at",
  ];

  for (const sql of additions) {
    try {
      await pool.query(sql);
    } catch (error) {
      if (error.code !== "ER_DUP_FIELDNAME") throw error;
    }
  }
}

async function ensureAdminAccount() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@jardimfranca.test";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminName = process.env.ADMIN_NAME || "Administrador Jardim França";

  await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES (?, ?, '', ?, 'admin')
     ON DUPLICATE KEY UPDATE
       full_name = VALUES(full_name),
       password_hash = VALUES(password_hash),
       role = 'admin'`,
    [adminName, adminEmail, hashPassword(adminPassword)],
  );
}

ensureDatabaseShape()
  .then(ensureAdminAccount)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Jardim Franca backend running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not prepare the database:", error);
    process.exit(1);
  });

