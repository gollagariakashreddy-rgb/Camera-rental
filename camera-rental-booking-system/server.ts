import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { dbInstance } from "./src/db/jsonDb.js";
import { GoogleGenAI } from "@google/genai";
import http from "http";

// Initialize Gemini SDK if API key is present, following System Guidelines
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Fixed system FAQs for SD Digitals Rule-Based Assistant fallback or prompt injection
const FAQ_GUIDE = `
SD Digitals Camera Rental Services FAQ Information:
1. Rental Process: Browse our catalog, select your dates, choose camera and optional accessories (Tripod: ₹150/day, Additional Battery: ₹100/day), fill in your pickup location (e.g., SD Digitals - Mumbai Store), review the pricing invoice, submit booking. Admin will review and approve. Pick up equipment on the start date, and return on the end date with checking.
2. Camera Availability: Tracked in real-time. If available_qty > 0, booking can proceed. Available status is updated on approval and returned status.
3. Pricing: Priced daily. A refundable Security Deposit is collected per camera (e.g., ₹10000 for Canon EOS R5) and fully refunded within 3-5 business days after inspection. GST of 18% is applied.
4. Cancellation Policy: Cancel up to 24 hours before pickup for an absolute 100% full refund of both deposit and rental charges.
5. Deposit Policy: Security deposits are mandatory and refundable. They protect against major hardware failures or unreturned assets. They are processed within 3-5 business days back to your bank.
6. Returns, Extensions & Damages: On return, equipment is rated (Excellent, Good, Scratched, Damaged). Minor cosmetic wear/scratches carry no penalty. Damage incurs functional repair costs deduced from your deposit. You can request booking extensions up to 12 hours before return if the item isn't booked by another.
7. Recommendations Support:
  - Wedding Photography/Videography -> Recommend "Sony A7 IV" (33MP hybrid performance, excellent dual slot low light autofocus)
  - Wildlife/Sports -> Recommend "Canon EOS R5" (45MP high speed, 8K, animal eye autofocus tracking)
  - YouTube/Vloggers -> Recommend "Sony ZV-E10" (Lightweight, product showcase, vlog features)
  - Filmmaking/Cinema -> Recommend "Blackmagic Pocket Cinema Camera 6K" (Pro Super 35 raw cinema footage)
  - General Photography -> Recommend "Nikon Z6 II" or "Nikon Z8" for balanced flagship power.
`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Proxy middleware to forward API requests to backend server
  app.use("/api/auth", (req, res) => {
    const fullPath = `/api/auth${req.path}`;
    const options = {
      hostname: "localhost",
      port: 5000,
      path: fullPath,
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        ...req.headers
      }
    };

    const proxyReq = http.request(options, (proxyRes) => {
      let data = "";
      proxyRes.on("data", chunk => data += chunk);
      proxyRes.on("end", () => {
        res.statusCode = proxyRes.statusCode || 200;
        Object.keys(proxyRes.headers).forEach(key => {
          res.setHeader(key, proxyRes.headers[key]);
        });
        res.end(data);
      });
    });

    proxyReq.on("error", (error) => {
      console.error("Proxy error:", error);
      res.status(500).json({ error: "Backend server error" });
    });

    if (req.body && Object.keys(req.body).length > 0) {
      proxyReq.write(JSON.stringify(req.body));
    }
    proxyReq.end();
  });

  // 1. AUTHENTICATION APIs
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    let user = dbInstance.getUserByEmail(email);
    if (!user) {
      // Auto-extract name from email or string
      const userPrefix = email.includes("@") ? email.split("@")[0] : email;
      const capitalizedName = userPrefix.charAt(0).toUpperCase() + userPrefix.slice(1);
      
      // Auto-detect admin request in any input
      const isNewAdmin = email.toLowerCase().includes("admin") || password.toLowerCase().includes("admin");
      
      user = dbInstance.createUser({
        name: capitalizedName || "Visitor",
        email: email,
        password_hash: password,
        mobile: "9876543210",
        address: "Mumbai Workspace, India",
        role: isNewAdmin ? "admin" : "customer"
      });
    }

    dbInstance.createActivityLog(user.role, user.id, "LOGIN", `${user.name} logged in successfully via open auth`);

    // Return session payload
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        role: user.role
      },
      token: `mock-jwt-token-for-user-${user.id}`
    });
  });

  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, mobile, address } = req.body;
    if (!name || !email || !password || !mobile || !address) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const exists = dbInstance.getUserByEmail(email);
    if (exists) {
      return res.status(400).json({ error: "User with this email already exists" });
    }

    const newUser = dbInstance.createUser({
      name,
      email,
      password_hash: password,
      mobile,
      address,
      role: "customer"
    });

    dbInstance.createActivityLog("customer", newUser.id, "REGISTER", `${newUser.name} registered account`);

    res.status(201).json({
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        mobile: newUser.mobile,
        address: newUser.address,
        role: newUser.role
      }
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    res.json({ success: true, message: "Logged out successfully" });
  });

  // 2. CAMERAS INVENTORY APIs
  app.get("/api/cameras", (req, res) => {
    const { brand, category, search, sortBy } = req.query;
    let cameraList = dbInstance.getCameras();

    // Filters
    if (brand && brand !== "All Brands" && brand !== "") {
      cameraList = cameraList.filter(c => c.brand.toLowerCase() === (brand as string).toLowerCase());
    }
    if (category && category !== "All Categories" && category !== "") {
      cameraList = cameraList.filter(c => c.category.toLowerCase() === (category as string).toLowerCase());
    }
    if (search && (search as string).trim() !== "") {
      const q = (search as string).toLowerCase();
      cameraList = cameraList.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.brand.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === "price_asc") {
      cameraList.sort((a, b) => a.rental_price - b.rental_price);
    } else if (sortBy === "price_desc") {
      cameraList.sort((a, b) => b.rental_price - a.rental_price);
    } else if (sortBy === "popular") {
      cameraList.sort((a, b) => b.quantity - a.quantity);
    }

    res.json(cameraList);
  });

  app.get("/api/cameras/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const camera = dbInstance.getCameraById(id);
    if (!camera) {
      return res.status(404).json({ error: "Camera not found" });
    }
    res.json(camera);
  });

  app.post("/api/cameras", (req, res) => {
    // Admin operation
    const { name, brand, category, sensor_type, description, rental_price, deposit, quantity, image_url, accessories, serial_no } = req.body;
    if (!name || !brand || !category || !rental_price || !deposit || !quantity || !serial_no) {
      return res.status(400).json({ error: "Required fields are missing" });
    }

    const newCamera = dbInstance.createCamera({
      name,
      brand,
      category,
      sensor_type: sensor_type || "N/A",
      description: description || "",
      rental_price: parseFloat(rental_price),
      deposit: parseFloat(deposit),
      quantity: parseInt(quantity),
      available_qty: parseInt(quantity),
      status: "Available",
      image_url: image_url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32",
      accessories: Array.isArray(accessories) ? accessories : [],
      serial_no
    });

    res.status(201).json(newCamera);
  });

  app.put("/api/cameras/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const camera = dbInstance.updateCamera(id, req.body);
    if (!camera) {
      return res.status(404).json({ error: "Camera not found to update" });
    }
    res.json(camera);
  });

  app.delete("/api/cameras/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const success = dbInstance.deleteCamera(id);
    if (!success) {
      return res.status(404).json({ error: "Camera not found to delete" });
    }
    res.json({ success: true, message: "Camera deleted successfully" });
  });

  // 3. BOOKINGS APIs
  app.post("/api/bookings", (req, res) => {
    const { user_id, camera_id, pickup_date, return_date, pickup_location, return_location, need_tripod, need_battery } = req.body;
    if (!user_id || !camera_id || !pickup_date || !return_date) {
      return res.status(400).json({ error: "Essential booking parameters are missing" });
    }

    const camera = dbInstance.getCameraById(parseInt(camera_id));
    if (!camera) {
      return res.status(404).json({ error: "Camera not found" });
    }

    if (camera.available_qty <= 0) {
      return res.status(400).json({ error: "Camera is out of stock for the selected dates" });
    }

    // Calculating date length
    const start = new Date(pickup_date);
    const end = new Date(return_date);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const total_days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    // Pricing calculation
    const rental_amount = camera.rental_price * total_days;
    let addon_amount = 0;
    if (need_tripod) addon_amount += 150 * total_days;
    if (need_battery) addon_amount += 100 * total_days;

    const baseSum = rental_amount + addon_amount;
    const gst_amount = Math.round(baseSum * 0.18); // 18% GST
    const security_deposit = camera.deposit;
    const total_amount = baseSum + gst_amount + security_deposit;

    const booking = dbInstance.createBooking({
      user_id: parseInt(user_id),
      camera_id: parseInt(camera_id),
      pickup_date,
      return_date,
      total_days,
      pickup_location: pickup_location || "SD Digitals - Mumbai Store",
      return_location: return_location || "SD Digitals - Mumbai Store",
      need_tripod: !!need_tripod,
      need_battery: !!need_battery,
      status: "Pending",
      payment_status: "Paid", // Assume paid on checkout demo
      rental_amount,
      addon_amount,
      gst_amount,
      security_deposit,
      total_amount
    });

    res.status(201).json(booking);
  });

  app.get("/api/bookings", (req, res) => {
    const { user_id, role } = req.query;
    let list = dbInstance.getBookings();

    if (role === "customer" && user_id) {
      list = list.filter(b => b.user_id === parseInt(user_id as string));
    }

    // Embed camera and user details
    const hydratedList = list.map(booking => {
      const camera = dbInstance.getCameraById(booking.camera_id);
      const user = dbInstance.getUserById(booking.user_id);
      return {
        ...booking,
        camera: camera || null,
        user: user ? { id: user.id, name: user.name, email: user.email, mobile: user.mobile } : null
      };
    });

    // Sort newest bookings first
    hydratedList.sort((a, b) => b.id - a.id);

    res.json(hydratedList);
  });

  app.get("/api/bookings/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const booking = dbInstance.getBookingById(id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    const camera = dbInstance.getCameraById(booking.camera_id);
    const user = dbInstance.getUserById(booking.user_id);
    res.json({
      ...booking,
      camera: camera || null,
      user: user ? { id: user.id, name: user.name, email: user.email, mobile: user.mobile } : null
    });
  });

  app.put("/api/bookings/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const booking = dbInstance.updateBooking(id, req.body);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found to update" });
    }

    // Add activity log
    dbInstance.createActivityLog("admin", 2, "UPDATE_BOOKING_STATUS", `Admin updated status of ${booking.booking_no} to ${booking.status}`);

    const camera = dbInstance.getCameraById(booking.camera_id);
    const user = dbInstance.getUserById(booking.user_id);
    res.json({
      ...booking,
      camera: camera || null,
      user: user ? { id: user.id, name: user.name, email: user.email, mobile: user.mobile } : null
    });
  });

  app.delete("/api/bookings/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const success = dbInstance.deleteBooking(id);
    if (!success) {
      return res.status(404).json({ error: "Booking not found to delete" });
    }
    res.json({ success: true, message: "Booking deleted successfully" });
  });

  // DATABASE DIAGNOSTIC UTILITIES
  app.post("/api/db/clear-bookings", (req, res) => {
    dbInstance.clearAllBookings();
    res.json({ success: true, message: "All bookings deleted, camera available stock quantities restored." });
  });

  app.post("/api/db/reset", (req, res) => {
    dbInstance.resetToDefaults();
    res.json({ success: true, message: "Database reset to system factory defaults successfully." });
  });

  // 4. QUOTATIONS APIs
  app.post("/api/quotations", (req, res) => {
    const { user_id, camera_id, pickup_date, return_date, estimated_amount } = req.body;
    if (!user_id || !camera_id || !pickup_date || !return_date) {
      return res.status(400).json({ error: "Required quotation fields missing" });
    }

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 7); // Valid for 7 days

    const quote = dbInstance.createQuotation({
      user_id: parseInt(user_id),
      camera_id: parseInt(camera_id),
      pickup_date,
      return_date,
      custom_price: null,
      estimated_amount: parseFloat(estimated_amount),
      status: "Pending",
      valid_until: validUntil.toISOString().split('T')[0]
    });

    res.status(201).json(quote);
  });

  app.get("/api/quotations", (req, res) => {
    const list = dbInstance.getQuotations().map(q => {
      const camera = dbInstance.getCameraById(q.camera_id);
      const user = dbInstance.getUserById(q.user_id);
      return {
        ...q,
        camera: camera || null,
        user: user ? { name: user.name, email: user.email } : null
      };
    });
    res.json(list);
  });

  app.put("/api/quotations/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const updated = dbInstance.updateQuotation(id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Quotation not found" });
    }
    res.json(updated);
  });

  // 5. EQUIPMENT RETURNS & DAMAGES APIs
  app.post("/api/returns", (req, res) => {
    const { booking_id, checked_by_admin_id, condition_rating, is_damaged, damage_description, repair_cost } = req.body;
    if (!booking_id || !condition_rating) {
      return res.status(400).json({ error: "Booking ID and condition rating are required" });
    }

    const returnRecord = dbInstance.createReturn({
      booking_id: parseInt(booking_id),
      checked_by_admin_id: parseInt(checked_by_admin_id || 2),
      condition_rating,
      is_damaged: !!is_damaged,
      damage_description: damage_description || "",
      repair_cost: parseFloat(repair_cost || 0)
    });

    res.status(201).json(returnRecord);
  });

  app.get("/api/damage-reports", (req, res) => {
    const list = dbInstance.getDamageReports().map(r => {
      const camera = dbInstance.getCameraById(r.camera_id);
      return { ...r, camera: camera || null };
    });
    res.json(list);
  });

  app.put("/api/damage-reports/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const updated = dbInstance.updateDamageReport(id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Damage report not found" });
    }
    res.json(updated);
  });

  // 6. ANALYTICS REPORTS APIs
  app.get("/api/reports/revenue", (req, res) => {
    const bookings = dbInstance.getBookings().filter(b => b.status !== 'Cancelled');
    const revenueSum = bookings.reduce((sum, b) => sum + b.rental_amount + b.addon_amount, 0);

    // Grouping by date for charts
    const chartData = bookings.map(b => ({
      date: b.pickup_date,
      amount: b.rental_amount + b.addon_amount
    }));

    res.json({
      totalRevenue: revenueSum,
      chartData
    });
  });

  app.get("/api/reports/bookings", (req, res) => {
    const bookings = dbInstance.getBookings();
    const stats = {
      total: bookings.length,
      pending: bookings.filter(b => b.status === 'Pending').length,
      approved: bookings.filter(b => b.status === 'Approved').length,
      active: bookings.filter(b => b.status === 'Active').length,
      returned: bookings.filter(b => b.status === 'Returned').length,
      cancelled: bookings.filter(b => b.status === 'Cancelled').length
    };
    res.json(stats);
  });

  app.get("/api/reports/customers", (req, res) => {
    const users = dbInstance.getUsers().filter(u => u.role === 'customer');
    const bookings = dbInstance.getBookings();

    const result = users.map(user => {
      const userBookings = bookings.filter(b => b.user_id === user.id);
      const totalSpend = userBookings.reduce((sum, b) => sum + b.total_amount, 0);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        bookingsCount: userBookings.length,
        totalSpend
      };
    });

    res.json(result);
  });

  app.get("/api/activity-logs", (req, res) => {
    res.json(dbInstance.getActivityLogs());
  });

  app.get("/api/notifications", (req, res) => {
    res.json(dbInstance.getNotifications());
  });

  app.post("/api/notifications/read", (req, res) => {
    dbInstance.markNotificationsAsRead();
    res.json({ success: true });
  });

  // 7. SMART FAQ / AI CHATBOT ROUTE (Gemini model: gemini-3.5-flash)
  app.post("/api/faq", async (req, res) => {
    const { question } = req.body;
    if (!question || question.trim() === "") {
      return res.status(400).json({ error: "Question is required" });
    }

    // Try Gemini first if available (comply with gemini-api skill rules)
    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: `You are SD Digitals' friendly, highly professional intelligent Camera Rental FAQ assistant.
Your goal is to guide clients with expert precision, suggesting real cameras from our inventory according to their shoots:
- Sony A7 IV for Wedding shoots
- Canon EOS R5 for Wildlife and Sports
- Sony ZV-E10 for YouTube and Vlogs
- Blackmagic Pocket Cinema Camera 6K (Blackmagic 6K) for filmmaking/cinemas
- Nikon Z6 II or Nikon Z8 for photography.

FAQ Context:
${FAQ_GUIDE}

User question: "${question}"
Answer directly, helpfully, and with professional composure. Keep the response to 200 words. Do not make up prices or policies outside the guide.`,
        });

        const reply = response.text || "I am here to assist with your rental needs.";
        return res.json({ answer: reply, model: "gemini-3.5-flash" });
      } catch (gemError) {
        console.error("Gemini call failed, falling back to rule-based engine: ", gemError);
      }
    }

    // Rule-Based Fallback
    const q = question.toLowerCase();
    let answer = "I apologize, but I wasn't able to find that specific info. Please feel free to ask about our Rental Process, Prices, Cancellation Policy, Deposits, or request a camera recommendation for Wedding, Wildlife, YouTube, or Filmmaking!";

    if (q.includes("recommend") || q.includes("suggest") || q.includes("shoot") || q.includes("which camera") || q.includes("buying") || q.includes("renting for")) {
      if (q.includes("wedding")) {
        answer = "For wedding photography and videography, we highly recommend the **Sony A7 IV**. Its 33MP hybrid sensor, superior autofocus, and excellent low-light color science make it the gold standard for wedding capture. (Rent: ₹2,200/day).";
      } else if (q.includes("wildlife") || q.includes("sports") || q.includes("bird")) {
        answer = "For wildlife or sports action, we recommend the flagship **Canon EOS R5**. With a blistering 45MP resolution, raw 8K video, and fast intelligent animal eye autofocus tracking, it catches every micro-moment perfectly. (Rent: ₹2,500/day).";
      } else if (q.includes("youtube") || q.includes("vlog") || q.includes("stream")) {
        answer = "For YouTubers and creators, the **Sony ZV-E10** is our top recommendation. It is designed specifically for content creation, featuring a dedicated product showcase focus setting, light body, and superb built-in audio. (Rent: ₹1,200/day).";
      } else if (q.includes("film") || q.includes("movie") || q.includes("cinema")) {
        answer = "For advanced filmmaking, nothing beats the **Blackmagic Pocket Cinema Camera 6K**. It records standard cinema-grade RAW footage with extreme dynamic range directly onto your drive, perfect for storytelling. (Rent: ₹3,200/day).";
      } else {
        answer = "We have customized options! Let us know if your shoot is photography-focused (we suggest the Nikon Z8 or Z6 II) or video-focused so we can recommend the perfect match for SD Digitals!";
      }
    } else if (q.includes("process") || q.includes("how to rent") || q.includes("how it works")) {
      answer = "Renting is simple! 1. Browse our cameras catalog. 2. Select dates. 3. Enter details & locations. 4. Review pricing invoice with refundable deposit. 5. Book. Our team reviews and approves your reservation instantly!";
    } else if (q.includes("price") || q.includes("pricing") || q.includes("cost") || q.includes("rate")) {
      answer = "Our rentals are priced daily, ranging from ₹1,200/day for the Sony ZV-E10 up to ₹3,200/day for Blackmagic 6K. Accessories like Tripods (₹150/day) and Extra Batteries (₹100/day) can be added. We also apply a standard 18% GST.";
    } else if (q.includes("cancel") || q.includes("cancellation") || q.includes("refund")) {
      answer = "You can cancel any booking up to 24 hours prior to your pickup date for a full refund of your payment and security security deposit. Cancellations within 24 hours are subject to a 1-day rental charge.";
    } else if (q.includes("deposit") || q.includes("security")) {
      answer = "A refundable Security Deposit is collected per camera (e.g. ₹10,000 for Canon EOS R5) on pickup. This protects against damage and is fully auto-refunded to your bank within 3-5 business days upon damage-free return.";
    } else if (q.includes("damage") || q.includes("scratch") || q.includes("broken")) {
      answer = "If equipment is damaged, a repair cost estimate is prepared, which is deducted from your security deposit. Minor cosmetic hairline wear and tear is fully forgiven. We prioritize care and sanitization!";
    }

    res.json({ answer, model: "rule-based" });
  });

  // Vite Integration for development / static server for product builds
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SD Digitals Server running on port ${PORT}`);
  });
}

startServer();
