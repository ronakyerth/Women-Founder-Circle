import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import pkg from "pg";
const { Pool } = pkg;
import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize PostgreSQL pool
const pool = process.env.DATABASE_URL 
  ? new Pool({ 
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : null;

// Initialize Razorpay
const razorpay = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

// Ensure database table exists if connected
if (pool) {
  pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id SERIAL PRIMARY KEY,
      business_name VARCHAR(255) NOT NULL,
      founder_name VARCHAR(255) NOT NULL,
      whatsapp VARCHAR(20) NOT NULL,
      email VARCHAR(255) NOT NULL,
      address TEXT NOT NULL,
      social_link TEXT NOT NULL,
      website TEXT,
      zone VARCHAR(100) NOT NULL,
      area VARCHAR(255) NOT NULL,
      pincode VARCHAR(20) NOT NULL,
      category VARCHAR(100) NOT NULL,
      description TEXT NOT NULL,
      nature VARCHAR(100) NOT NULL,
      has_gst VARCHAR(10) NOT NULL,
      gst_number VARCHAR(100),
      ticket_size VARCHAR(100) NOT NULL,
      unique_pitch TEXT NOT NULL,
      want_to_lead VARCHAR(10) NOT NULL,
      lead_reason TEXT,
      goals TEXT,
      can_dedicate_time VARCHAR(10),
      referral_code VARCHAR(100),
      payment_status VARCHAR(50) DEFAULT 'pending',
      razorpay_order_id VARCHAR(255),
      razorpay_payment_id VARCHAR(255),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `).catch(err => console.error("Error creating table:", err));
}

// API Routes
app.post("/api/register", async (req, res) => {
  try {
    const data = req.body;
    
    // Create Razorpay Order
    let order: any = null;
    if (razorpay) {
      order = await razorpay.orders.create({
        amount: 399900, // Amount in paise (₹3,999)
        currency: "INR",
        receipt: `receipt_${Date.now()}`
      });
    }

    let applicationId = null;
    
    if (pool) {
      const result = await pool.query(
        `INSERT INTO applications (
          business_name, founder_name, whatsapp, email, address, social_link, website,
          zone, area, pincode, category, description, nature, has_gst, gst_number,
          ticket_size, unique_pitch, want_to_lead, lead_reason, goals, can_dedicate_time,
          referral_code, razorpay_order_id
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23) RETURNING id`,
        [
          data.businessName, data.founderName, data.whatsapp, data.email, data.address,
          data.socialLink, data.website, data.zone, data.area, data.pincode,
          data.category, data.description, data.nature, data.hasGst, data.gstNumber,
          data.ticketSize, data.uniquePitch, data.wantToLead, data.leadReason, data.goals,
          data.canDedicateTime, data.referralCode, order ? order.id : null
        ]
      );
      applicationId = result.rows[0].id;
    }

    res.json({
      success: true,
      order: order,
      applicationId: applicationId,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || null
    });
  } catch (error: any) {
    console.error("Register Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/verify-payment", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, applicationId } = req.body;
    
    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ success: false, error: "Razorpay secret missing" });
    }

    // Verify signature
    const text = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(text.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      if (pool && applicationId) {
        // Update database
        await pool.query(
          `UPDATE applications SET payment_status = 'paid', razorpay_payment_id = $1 WHERE id = $2`,
          [razorpay_payment_id, applicationId]
        );
      }
      res.json({ success: true, message: "Payment verified successfully" });
    } else {
      res.status(400).json({ success: false, error: "Invalid signature" });
    }
  } catch (error: any) {
    console.error("Verify Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/members", async (req, res) => {
  try {
    if (!pool) return res.json([]);
    const result = await pool.query(
      `SELECT id, business_name, founder_name, category, zone, website, social_link 
       FROM applications 
       WHERE payment_status = 'paid' 
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error: any) {
    console.error("Fetch Members Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/zones/:name/members", async (req, res) => {
  try {
    if (!pool) return res.json([]);
    const zoneName = req.params.name;
    const result = await pool.query(
      `SELECT id, category 
       FROM applications 
       WHERE payment_status = 'paid' AND zone = $1`,
       [zoneName]
    );
    res.json(result.rows);
  } catch (error: any) {
    console.error("Fetch Zone Members Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/zones/stats", async (req, res) => {
  try {
    if (!pool) return res.json([]);
    const result = await pool.query(
      `SELECT zone, COUNT(id) as count 
       FROM applications 
       WHERE payment_status = 'paid' 
       GROUP BY zone`
    );
    res.json(result.rows);
  } catch (error: any) {
    console.error("Fetch Zone Stats Error:", error);
    res.status(500).json({ error: error.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // For Express 4
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
