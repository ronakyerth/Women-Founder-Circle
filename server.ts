import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import pkg from "pg";
const { Pool } = pkg;
import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '5000');

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize PostgreSQL pool
const pool = process.env.DATABASE_URL 
  ? new Pool({ 
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : null;

// Initialize Database Schema automatically for Render and dev environments
async function initializeDB() {
  if (!pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE
      );
      CREATE TABLE IF NOT EXISTS subcategories (
        id SERIAL PRIMARY KEY,
        category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        UNIQUE(category_id, name)
      );
      CREATE TABLE IF NOT EXISTS settings (
        key VARCHAR(100) PRIMARY KEY,
        value TEXT NOT NULL
      );
      ALTER TABLE applications ADD COLUMN IF NOT EXISTS image_url VARCHAR(1000);
      ALTER TABLE applications ADD COLUMN IF NOT EXISTS subcategory VARCHAR(255);
      ALTER TABLE applications ALTER COLUMN image_url TYPE TEXT;
    `);
    // Seed default membership price if not set
    await pool.query(`INSERT INTO settings (key, value) VALUES ('membership_price', '4500') ON CONFLICT (key) DO NOTHING`);
    console.log("DB schema synchronized");
  } catch (err) {
    console.error("DB schema sync error (might already exist or permission issue):", err);
  }
}
initializeDB();

// Initialize Razorpay
const razorpay = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

// Initialize Resend
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Helper: get membership price from DB (in rupees)
async function getMembershipPrice(): Promise<number> {
  if (!pool) return 4500;
  try {
    const r = await pool.query(`SELECT value FROM settings WHERE key = 'membership_price'`);
    return r.rows.length ? parseInt(r.rows[0].value, 10) || 4500 : 4500;
  } catch { return 4500; }
}

// Helper: send payment confirmation email
async function sendConfirmationEmail(to: string, founderName: string, businessName: string, amount: number, transactionId: string) {
  if (!resend) { console.warn("Resend not configured, skipping email"); return; }
  try {
    const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    await resend.emails.send({
      from: "Women Founders Circle <onboarding@resend.dev>",
      to: [to],
      subject: "🎉 Welcome to Women Founders Circle — Payment Confirmed!",
      html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF7F2;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F2;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E8E0D5;">
        <!-- Header -->
        <tr><td style="background:#3D1E5C;padding:40px;text-align:center;">
          <h1 style="margin:0;color:#C9973A;font-family:Georgia,serif;font-size:28px;letter-spacing:1px;">Women Founders Circle</h1>
          <p style="margin:8px 0 0;color:#ffffff99;font-size:13px;letter-spacing:2px;text-transform:uppercase;">Membership Confirmed</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:40px;">
          <p style="color:#3D1E5C;font-size:22px;margin:0 0 8px;">Dear ${founderName},</p>
          <p style="color:#666;font-size:15px;line-height:1.6;margin:0 0 24px;">
            Welcome to the circle! Your membership for <strong>${businessName}</strong> has been successfully confirmed. We're thrilled to have you as a founding member.
          </p>
          <!-- Receipt box -->
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F2;border-radius:12px;padding:24px;margin-bottom:24px;">
            <tr><td>
              <h3 style="margin:0 0 16px;color:#3D1E5C;font-size:16px;">Payment Receipt</h3>
              <table width="100%" cellpadding="6" cellspacing="0">
                <tr><td style="color:#888;font-size:13px;">Date</td><td style="color:#333;font-size:13px;text-align:right;">${date}</td></tr>
                <tr><td style="color:#888;font-size:13px;">Founder Name</td><td style="color:#333;font-size:13px;text-align:right;">${founderName}</td></tr>
                <tr><td style="color:#888;font-size:13px;">Business</td><td style="color:#333;font-size:13px;text-align:right;">${businessName}</td></tr>
                <tr><td style="color:#888;font-size:13px;">Transaction ID</td><td style="color:#333;font-size:13px;text-align:right;font-family:monospace;">${transactionId}</td></tr>
                <tr style="border-top:1px solid #E8E0D5;">
                  <td style="color:#3D1E5C;font-size:15px;font-weight:bold;padding-top:12px;">Amount Paid</td>
                  <td style="color:#C9973A;font-size:18px;font-weight:bold;text-align:right;padding-top:12px;">₹${amount.toLocaleString('en-IN')}</td>
                </tr>
                <tr><td colspan="2" style="text-align:center;padding-top:8px;">
                  <span style="background:#E6F4EA;color:#2E7D32;font-size:12px;padding:4px 12px;border-radius:20px;">✓ Payment Successful</span>
                </td></tr>
              </table>
            </td></tr>
          </table>
          <!-- Next steps -->
          <h3 style="color:#3D1E5C;font-size:16px;margin:0 0 16px;">What happens next?</h3>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
            <tr><td style="padding:8px 0;">
              <span style="font-size:20px;">📱</span>
              <span style="color:#555;font-size:14px;margin-left:10px;">You'll be added to your Zone's WhatsApp group soon.</span>
            </td></tr>
            <tr><td style="padding:8px 0;">
              <span style="font-size:20px;">🤝</span>
              <span style="color:#555;font-size:14px;margin-left:10px;">A WFC representative will call you within 48 business hours.</span>
            </td></tr>
            <tr><td style="padding:8px 0;">
              <span style="font-size:20px;">❓</span>
              <span style="color:#555;font-size:14px;margin-left:10px;">For any doubts, WhatsApp <strong>Swati at +91 97678 72516</strong>.</span>
            </td></tr>
          </table>
          <!-- Spam notice -->
          <table width="100%" cellpadding="16" cellspacing="0" style="background:#FFF8E1;border-radius:8px;border-left:4px solid #C9973A;margin-bottom:24px;">
            <tr><td>
              <p style="margin:0;color:#7A5C00;font-size:13px;line-height:1.5;">
                📬 <strong>Please check your spam/junk folder</strong> for future WFC communications — our emails may sometimes land there. Mark us as safe to stay updated!
              </p>
            </td></tr>
          </table>
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#3D1E5C;padding:24px;text-align:center;">
          <p style="margin:0;color:#ffffff66;font-size:12px;">Women Founders Circle — Bangalore Women Power Initiative</p>
          <p style="margin:4px 0 0;color:#ffffff44;font-size:11px;">This is an automated payment confirmation. Please do not reply to this email.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
    });
    console.log(`Confirmation email sent to ${to}`);
  } catch (err) {
    console.error("Email send error (non-fatal):", err);
  }
}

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
      payment_status VARCHAR(50) DEFAULT 'wip',
      razorpay_order_id VARCHAR(255),
      razorpay_payment_id VARCHAR(255),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `).catch(err => console.error("Error creating table:", err));
}

// --- Settings API ---
app.get("/api/settings/price", async (req, res) => {
  try {
    const price = await getMembershipPrice();
    res.json({ price });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/admin/settings/price", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { price } = req.body;
    const parsed = parseInt(price, 10);
    if (!parsed || parsed < 1) return res.status(400).json({ error: "Invalid price" });
    await pool.query(`INSERT INTO settings (key, value) VALUES ('membership_price', $1) ON CONFLICT (key) DO UPDATE SET value = $1`, [parsed.toString()]);
    res.json({ success: true, price: parsed });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes
app.post("/api/register", async (req, res) => {
  try {
    const data = req.body;
    
    // Get dynamic membership price
    const priceInRupees = await getMembershipPrice();
    const priceInPaise = priceInRupees * 100;

    // Create Razorpay Order
    let order: any = null;
    if (razorpay) {
      order = await razorpay.orders.create({
        amount: priceInPaise,
        currency: "INR",
        receipt: `receipt_${Date.now()}`
      });
    }

    let applicationId = null;
    
    if (pool) {
      const result = await pool.query(
        `INSERT INTO applications (
          business_name, founder_name, whatsapp, email, address, social_link, website,
          zone, area, pincode, category, subcategory, description, nature, has_gst, gst_number,
          ticket_size, unique_pitch, want_to_lead, lead_reason, goals, can_dedicate_time,
          referral_code, razorpay_order_id, image_url
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25) RETURNING id`,
        [
          data.businessName, data.founderName, data.whatsapp, data.email, data.address,
          data.socialLink, data.website, data.zone, data.area, data.pincode,
          data.category, data.subcategory || null, data.description, data.nature, data.hasGst, data.gstNumber,
          data.ticketSize, data.uniquePitch, data.wantToLead, data.leadReason, data.goals,
          data.canDedicateTime, data.referralCode, order ? order.id : null, data.imageUrl || null
        ]
      );
      applicationId = result.rows[0].id;
    }

    res.json({
      success: true,
      order: order,
      applicationId: applicationId,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || null,
      membershipPrice: priceInRupees
    });
  } catch (error: any) {
    console.error("Register Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Check if an application's payment was completed (used as UPI QR fallback)
app.get("/api/payment-status/:applicationId", async (req, res) => {
  try {
    if (!pool) return res.json({ paid: false });
    const { applicationId } = req.params;
    const result = await pool.query(
      `SELECT payment_status, razorpay_payment_id, founder_name, business_name, email FROM applications WHERE id = $1`,
      [applicationId]
    );
    if (!result.rows.length) return res.json({ paid: false });
    const row = result.rows[0];
    const paid = row.payment_status === 'paid';
    const price = await getMembershipPrice();
    res.json({
      paid,
      founderName: row.founder_name,
      businessName: row.business_name,
      transactionId: row.razorpay_payment_id || '',
      amountPaid: price
    });
  } catch (error: any) {
    res.status(500).json({ paid: false, error: error.message });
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
      let founderEmail = '';
      let founderName = '';
      let businessName = '';
      let amountPaid = 4500;

      if (pool && applicationId) {
        // Update payment status to paid
        await pool.query(
          `UPDATE applications SET payment_status = 'paid', razorpay_payment_id = $1 WHERE id = $2`,
          [razorpay_payment_id, applicationId]
        );
        // Fetch applicant details for email
        const appRow = await pool.query(
          `SELECT email, founder_name, business_name FROM applications WHERE id = $1`,
          [applicationId]
        );
        if (appRow.rows.length) {
          founderEmail = appRow.rows[0].email;
          founderName = appRow.rows[0].founder_name;
          businessName = appRow.rows[0].business_name;
        }
        amountPaid = await getMembershipPrice();
      }

      // Send confirmation email (non-blocking)
      if (founderEmail) {
        sendConfirmationEmail(founderEmail, founderName, businessName, amountPaid, razorpay_payment_id);
      }

      res.json({ success: true, message: "Payment verified successfully", amountPaid, founderName });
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
      `SELECT id, business_name, founder_name, category, subcategory, zone, website, social_link, image_url, payment_status 
       FROM applications 
       ORDER BY created_at DESC`
    );
    
    const paidMembers = result.rows.filter(app => {
      const status = app.paymentStatus || app.payment_status;
      return status?.toString().trim().toLowerCase() === 'paid';
    });
    
    res.json(paidMembers);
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
       WHERE payment_status ILIKE 'paid' AND zone = $1`,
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
       WHERE payment_status ILIKE 'paid' 
       GROUP BY zone`
    );
    res.json(result.rows);
  } catch (error: any) {
    console.error("Fetch Zone Stats Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Admin Auth Middleware (simple token based for example)
const ADMIN_TOKEN = "admin_wfc_token_123";

app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body;
  if (email === "ronak.desai8@gmail.com" && password === "WFC123#") {
    res.json({ success: true, token: ADMIN_TOKEN });
  } else {
    res.status(401).json({ success: false, error: "Invalid credentials" });
  }
});

app.get("/api/admin/members", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.json([]);
    const result = await pool.query(`SELECT * FROM applications ORDER BY created_at DESC`);
    res.json(result.rows);
  } catch (error: any) {
    console.error("Fetch Admin Members Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/admin/members", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    
    const data = req.body;
    await pool.query(
      `INSERT INTO applications (
        business_name, founder_name, whatsapp, email, address, social_link, website,
        zone, area, pincode, category, subcategory, description, nature, has_gst, gst_number,
        ticket_size, unique_pitch, want_to_lead, lead_reason, goals, can_dedicate_time,
        payment_status, image_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)`,
      [
        data.business_name || '', data.founder_name || '', data.whatsapp || '', data.email || '', data.address || '',
        data.social_link || '', data.website || '', data.zone || '', data.area || '', data.pincode || '',
        data.category || '', data.subcategory || null, data.description || '', data.nature || '', data.has_gst || 'no', data.gst_number || '',
        data.ticket_size || '', data.unique_pitch || '', data.want_to_lead || 'no', data.lead_reason || '', data.goals || '',
        data.can_dedicate_time || '', data.payment_status || 'wip', data.image_url || null
      ]
    );
    res.json({ success: true });
  } catch (error: any) {
    console.error("Create Member Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/admin/members/bulk", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    
    const members = req.body.members || [];
    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ error: "No valid members data provided" });
    }

    let successCount = 0;
    
    // We do sequential inserts/updates
    for (const data of members) {
      // Skip empty rows (no name and no business)
      const founderName = (data.founder_name || '').toString().trim();
      const businessName = (data.business_name || '').toString().trim();
      if (!founderName && !businessName) continue;

      // Convert Google Drive share URLs to direct image URLs
      if (data.image_url && data.image_url.includes('drive.google.com')) {
        const match = data.image_url.match(/\/d\/([\w-]+)/);
        if (match) data.image_url = `https://lh3.googleusercontent.com/d/${match[1]}=w800`;
      }

      // Find existing member by email or business_name
      const existing = await pool.query(
        `SELECT id FROM applications WHERE (email != '' AND LOWER(email) = LOWER($1)) OR (business_name != '' AND LOWER(business_name) = LOWER($2)) LIMIT 1`,
        [data.email || 'N/A', data.business_name || 'N/A']
      );

      if (existing.rows.length > 0) {
        // Update existing member
        const id = existing.rows[0].id;
        await pool.query(
          `UPDATE applications SET 
            founder_name = COALESCE(NULLIF($1, ''), founder_name),
            whatsapp = COALESCE(NULLIF($2, ''), whatsapp),
            address = COALESCE(NULLIF($3, ''), address),
            social_link = COALESCE(NULLIF($4, ''), social_link),
            website = COALESCE(NULLIF($5, ''), website),
            zone = COALESCE(NULLIF($6, ''), zone),
            area = COALESCE(NULLIF($7, ''), area),
            pincode = COALESCE(NULLIF($8, ''), pincode),
            category = COALESCE(NULLIF($9, ''), category),
            subcategory = COALESCE($10, subcategory),
            image_url = COALESCE(NULLIF($11, ''), image_url),
            payment_status = COALESCE(NULLIF($12, ''), payment_status)
           WHERE id = $13`,
          [
            data.founder_name || '', data.whatsapp || '', data.address || '', 
            data.social_link || '', data.website || '', data.zone || '', 
            data.area || '', data.pincode || '', data.category || '', 
            data.subcategory || null, data.image_url || null, data.payment_status || 'wip', id
          ]
        );
      } else {
        // Insert new member
        await pool.query(
          `INSERT INTO applications (
            business_name, founder_name, whatsapp, email, address, social_link, website,
            zone, area, pincode, category, subcategory, description, nature, has_gst, gst_number,
            ticket_size, unique_pitch, want_to_lead, lead_reason, goals, can_dedicate_time,
            payment_status, image_url
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)`,
          [
            data.business_name || '', data.founder_name || '', data.whatsapp || '', data.email || '', data.address || '',
            data.social_link || '', data.website || '', data.zone || '', data.area || '', data.pincode || '',
            data.category || '', data.subcategory || null, data.description || '', data.nature || '', data.has_gst || 'no', data.gst_number || '',
            data.ticket_size || '', data.unique_pitch || '', data.want_to_lead || 'no', data.lead_reason || '', data.goals || '',
            data.can_dedicate_time || '', data.payment_status || 'paid', data.image_url || null
          ]
        );
      }
      successCount++;
    }

    res.json({ success: true, count: successCount });
  } catch (error: any) {
    console.error("Bulk Insert/Update Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/admin/members/bulk-delete", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: "No ids provided" });
    }

    // Ensure we are passing integer array
    await pool.query('DELETE FROM applications WHERE id = ANY($1::int[])', [ids]);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Bulk Delete Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Cleanup junk records (empty name + business_name) — called on startup and via admin
async function cleanupJunkRecords() {
  if (!pool) return;
  try {
    const result = await pool.query(
      `DELETE FROM applications WHERE TRIM(COALESCE(founder_name,'')) = '' AND TRIM(COALESCE(business_name,'')) = ''`
    );
    if (result.rowCount && result.rowCount > 0) {
      console.log(`Cleaned up ${result.rowCount} junk records`);
    }
  } catch (err) {
    console.error("Cleanup error:", err);
  }
}
cleanupJunkRecords();

app.post("/api/admin/cleanup-junk", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const result = await pool.query(
      `DELETE FROM applications WHERE TRIM(COALESCE(founder_name,'')) = '' AND TRIM(COALESCE(business_name,'')) = ''`
    );
    res.json({ success: true, deleted: result.rowCount });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/admin/members/:id", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    
    const data = req.body;
    const { id } = req.params;
    
    await pool.query(
      `UPDATE applications SET 
        business_name = $1, founder_name = $2, whatsapp = $3, email = $4, address = $5,
        social_link = $6, website = $7, zone = $8, area = $9, pincode = $10, category = $11,
        subcategory = $12, description = $13, nature = $14, payment_status = $15, image_url = $16
       WHERE id = $17`,
      [
        data.business_name || '', data.founder_name || '', data.whatsapp || '', data.email || '', data.address || '',
        data.social_link || '', data.website || '', data.zone || '', data.area || '', data.pincode || '',
        data.category || '', data.subcategory || null, data.description || '', data.nature || '', data.payment_status || 'wip', data.image_url || null, id
      ]
    );
    res.json({ success: true });
  } catch (error: any) {
    console.error("Update Member Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/admin/members/:id", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    
    const { id } = req.params;
    await pool.query(`DELETE FROM applications WHERE id = $1`, [id]);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Delete Member Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// --- Categories and Subcategories API ---

app.get("/api/categories", async (req, res) => {
  try {
    if (!pool) return res.json([]);
    const categoriesResult = await pool.query(`SELECT * FROM categories ORDER BY name`);
    const subcatsResult = await pool.query(`SELECT * FROM subcategories ORDER BY name`);
    
    const categories = categoriesResult.rows.map(cat => {
      return {
        ...cat,
        subcategories: subcatsResult.rows
          .filter(sub => sub.category_id === cat.id)
          .map(sub => ({ id: sub.id, name: sub.name }))
      };
    });
    res.json(categories);
  } catch (error: any) {
    console.error("Fetch Categories Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/admin/categories/bulk", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    
    const data = req.body.categories || [];
    if (!Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ error: "No valid categories data provided" });
    }

    let successCount = 0;
    
    for (const row of data) {
      const categoryName = row.category ? row.category.trim() : null;
      const subcategoryName = row.subcategory ? row.subcategory.trim() : null;
      
      if (!categoryName) continue;

      // Insert category if it doesn't exist
      const catRes = await pool.query(
        `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
        [categoryName]
      );
      const catId = catRes.rows[0].id;

      // Insert subcategory if provided
      if (subcategoryName) {
        await pool.query(
          `INSERT INTO subcategories (category_id, name) VALUES ($1, $2) ON CONFLICT (category_id, name) DO NOTHING`,
          [catId, subcategoryName]
        );
      }
      successCount++;
    }

    res.json({ success: true, count: successCount });
  } catch (error: any) {
    console.error("Bulk Insert Categories Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/admin/categories", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "Unauthorized" });
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Category name required" });
    const result = await pool.query(
      `INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING RETURNING *`,
      [name.trim()]
    );
    if (!result.rows.length) return res.status(409).json({ error: "Category already exists" });
    res.json({ ...result.rows[0], subcategories: [] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/admin/categories/:id", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "Unauthorized" });
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { id } = req.params;
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Category name required" });
    await pool.query(`UPDATE categories SET name = $1 WHERE id = $2`, [name.trim(), id]);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/admin/categories/:id", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { id } = req.params;
    await pool.query(`DELETE FROM categories WHERE id = $1`, [id]);
    res.json({ success: true });
  } catch (error: any) {
    console.error("Delete Category Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/admin/categories/:id/subcategories", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "Unauthorized" });
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { id } = req.params;
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Subcategory name required" });
    const result = await pool.query(
      `INSERT INTO subcategories (category_id, name) VALUES ($1, $2) ON CONFLICT (category_id, name) DO NOTHING RETURNING *`,
      [id, name.trim()]
    );
    if (!result.rows.length) return res.status(409).json({ error: "Subcategory already exists" });
    res.json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/admin/subcategories/:id", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "Unauthorized" });
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { id } = req.params;
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Subcategory name required" });
    await pool.query(`UPDATE subcategories SET name = $1 WHERE id = $2`, [name.trim(), id]);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/admin/subcategories/:id", async (req, res) => {
  try {
    if (req.headers.authorization !== `Bearer ${ADMIN_TOKEN}`) return res.status(401).json({ error: "Unauthorized" });
    if (!pool) return res.status(500).json({ error: "DB not connected" });
    const { id } = req.params;
    await pool.query(`DELETE FROM subcategories WHERE id = $1`, [id]);
    res.json({ success: true });
  } catch (error: any) {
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
