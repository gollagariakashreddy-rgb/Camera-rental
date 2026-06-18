const express = require('express');
const cors = require('cors');
const db = require('./db');
const faq = require('./faq');
const workflow = require('./workflow');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve optional static files for UI verification
app.use(express.static('public'));

// --- API ROUTES ---

// 1. Health check & Welcome
app.get('/api/health', (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// 1.5. Authentication Endpoints
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Check if user exists in database
    const user = db.findOne("users", u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Simple password check (in production, use bcrypt)
    if (user.password !== password) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role || "customer"
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name are required" });
    }

    // Check if user already exists
    const existingUser = db.findOne("users", u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Create new user
    const userId = "user_" + Date.now();
    const newUser = db.insert("users", {
      id: userId,
      email,
      password, // In production, hash this with bcrypt
      name,
      role: "customer",
      created_at: new Date().toISOString()
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.json({ success: true, message: "Logout successful" });
});

// 2. Equipment Endpoints
app.get('/api/equipment', (req, res) => {
  const { status, q } = req.query;
  const list = db.findMany("equipment", item => {
    if (status && item.status !== status) return false;
    if (q) {
      const query = q.toLowerCase();
      return item.name.toLowerCase().includes(query) || item.category.toLowerCase().includes(query);
    }
    return true;
  });
  res.json(list);
});

app.get('/api/equipment/:id', (req, res) => {
  const item = db.findOne("equipment", e => e.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: `Equipment with ID ${req.params.id} not found.` });
  }
  res.json(item);
});

// 3. Booking Endpoints
app.post('/api/bookings', (req, res) => {
  try {
    // Validate and calculate price
    const totals = workflow.validateAndCalculateBooking(req.body);
    
    // Auto-generate booking ID
    const bookingId = "bk_" + Date.now() + "_" + Math.floor(Math.random() * 100);

    const bookingRecord = {
      id: bookingId,
      customer_name: req.body.customer_name,
      customer_email: req.body.customer_email,
      customer_phone: req.body.customer_phone,
      equipment_id: req.body.equipment_id,
      equipment_name: totals.equipment_name,
      start_date: req.body.start_date,
      end_date: req.body.end_date,
      rental_days: totals.rental_days,
      total_price: totals.total_price,
      deposit_amount: totals.deposit_amount,
      status: "pending",
      owner_assigned: "Unassigned",
      created_at: new Date().toISOString()
    };

    const newBooking = db.insert("bookings", bookingRecord);
    
    res.status(201).json({
      message: "Booking submitted successfully",
      booking: newBooking
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/bookings', (req, res) => {
  const { status } = req.query;
  const list = db.findMany("bookings", b => {
    if (status && b.status !== status) return false;
    return true;
  });
  res.json(list);
});

app.get('/api/bookings/:id', (req, res) => {
  const booking = db.findOne("bookings", b => b.id === req.params.id);
  if (!booking) {
    return res.status(404).json({ error: `Booking ${req.params.id} not found.` });
  }

  // Fetch return log if completed
  const returnLog = db.findOne("returns", r => r.booking_id === req.params.id);

  // Fetch relevant messages
  const chatLogs = db.findMany("chat_history", c => c.session_id === req.params.id);

  res.json({
    booking,
    return_log: returnLog,
    chat_history: chatLogs
  });
});

app.post('/api/bookings/:id/process', (req, res) => {
  try {
    const { action, owner_assigned } = req.body;
    if (!action) {
      return res.status(400).json({ error: "Missing required action parameter in body." });
    }

    const updatedBooking = workflow.processBookingStatus(req.params.id, action, owner_assigned);
    res.json({
      message: `Booking status updated to ${updatedBooking.status}`,
      booking: updatedBooking
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 4. Returns Endpoints
app.post('/api/returns', (req, res) => {
  try {
    const returnRecord = workflow.logReturn(req.body);
    res.status(201).json({
      message: "Equipment return logged successfully",
      return_log: returnRecord
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 5. Quotations Endpoints
app.post('/api/quotations', (req, res) => {
  try {
    const { customer_name, customer_email, details } = req.body;
    if (!customer_name || !customer_email || !details) {
      return res.status(400).json({ error: "Missing customer_name, customer_email or details." });
    }

    // Auto-calculate rough quote estimate (₹2000 per line item/day as standard simulation)
    const lineItemCount = details.split(',').length || 1;
    const estVal = lineItemCount * 4500; 

    const quoteId = "qt_" + Date.now();
    const quotation = db.insert("quotations", {
      id: quoteId,
      customer_name,
      customer_email,
      details,
      estimated_price: estVal,
      status: "pending"
    });

    res.status(201).json(quotation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/quotations', (req, res) => {
  res.json(db.findMany("quotations"));
});

// 6. Chat / FAQ Endpoints
app.post('/api/chat', (req, res) => {
  const { message, session_id } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }
  const response = faq.matchFAQ(message, session_id || "general");
  res.json(response);
});

// 7. Dashboard Metrics
app.get('/api/dashboard', (req, res) => {
  const allBookings = db.findMany("bookings");
  const allReturns = db.findMany("returns");
  const allNotifications = db.findMany("notifications");

  // Booking Counts
  const counts = {
    pending: 0,
    approved: 0,
    active: 0,
    completed: 0,
    cancelled: 0
  };

  let total_rental_revenue = 0;
  allBookings.forEach(b => {
    if (counts[b.status] !== undefined) {
      counts[b.status]++;
    }
    if (b.status === "completed" || b.status === "active") {
      total_rental_revenue += b.total_price;
    }
  });

  // Return Damage Revenue
  let total_damage_charges = 0;
  allReturns.forEach(r => {
    total_damage_charges += r.damage_charges;
  });

  // Calculate alerts (e.g. active bookings that have passed their return date)
  const alerts = [];
  const today = new Date();
  today.setHours(0,0,0,0);

  allBookings.forEach(b => {
    if (b.status === 'active') {
      const returnDate = new Date(b.end_date);
      if (returnDate < today) {
        alerts.push({
          type: "overdue",
          message: `Booking ${b.id} is overdue! Customer: ${b.customer_name} (+91 ${b.customer_phone}). Expected return date was ${b.end_date}.`
        });
      }
    }
  });

  // Handover Alerts (Chat logs flagged as handed over that haven't been resolved)
  const chatLogs = db.findMany("chat_history", c => c.sender === "bot" && c.handed_over === true);
  chatLogs.forEach(c => {
    alerts.push({
      type: "handover_required",
      message: `Customer requires assistance in chat session '${c.session_id}'. Last query: Bot transfer triggered.`
    });
  });

  res.json({
    counts,
    revenue: {
      total_rental_revenue,
      total_damage_charges,
      total_income: total_rental_revenue + total_damage_charges
    },
    alerts,
    notifications: allNotifications.slice(-10) // last 10 notifications
  });
});

// Central Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong on the server!" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Camera Rental Booking System Backend Running!`);
  console.log(`Server Port: ${PORT}`);
  console.log(`Health Check: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});
