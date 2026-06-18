import fs from 'fs';
import path from 'path';

// Define the absolute structure of our database to guarantee Type Safety
export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  mobile: string;
  address: string;
  role: 'customer' | 'admin';
  created_at: string;
}

export interface Camera {
  id: number;
  name: string;
  brand: string;
  category: string;
  sensor_type: string;
  description: string;
  rental_price: number;
  deposit: number;
  quantity: number;
  available_qty: number;
  status: 'Available' | 'Low Stock' | 'Out of Stock' | 'Maintenance';
  image_url: string;
  accessories: string[];
  serial_no: string;
}

export interface Booking {
  id: number;
  booking_no: string;
  user_id: number;
  pickup_date: string;
  return_date: string;
  total_days: number;
  pickup_location: string;
  return_location: string;
  need_tripod: boolean;
  need_battery: boolean;
  status: 'Pending' | 'Approved' | 'Active' | 'Returned' | 'Cancelled';
  payment_status: 'Pending' | 'Paid' | 'Refunded';
  created_at: string;
  camera_id: number; // primary rented camera
  rental_amount: number;
  addon_amount: number;
  gst_amount: number;
  security_deposit: number;
  total_amount: number;
}

export interface Quotation {
  id: number;
  quote_no: string;
  user_id: number;
  camera_id: number;
  pickup_date: string;
  return_date: string;
  custom_price: number | null;
  estimated_amount: number;
  status: 'Pending' | 'Approved' | 'Sent' | 'Expired';
  valid_until: string;
  created_at: string;
}

export interface Return {
  id: number;
  booking_id: number;
  return_date: string;
  checked_by_admin_id: number;
  condition_rating: 'Excellent' | 'Good' | 'Scratched' | 'Damaged';
  is_damaged: boolean;
  damage_description: string;
  repair_cost: number;
}

export interface DamageReport {
  id: number;
  return_id: number;
  camera_id: number;
  damage_description: string;
  repair_cost: number;
  status: 'Pending' | 'Under Repair' | 'Repaired' | 'Written Off';
  created_at: string;
  image_url?: string;
}

export interface Notification {
  id: number;
  recipient_type: 'customer' | 'admin';
  user_id: number | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ActivityLog {
  id: number;
  actor_type: 'customer' | 'admin';
  actor_id: number;
  action: string;
  details: string;
  created_at: string;
}

export interface DatabaseState {
  users: User[];
  cameras: Camera[];
  bookings: Booking[];
  quotations: Quotation[];
  returns: Return[];
  damageReports: DamageReport[];
  notifications: Notification[];
  activityLogs: ActivityLog[];
}

const DB_FILE_PATH = path.join(process.cwd(), 'src', 'db', 'data.json');

// Seeds corresponding to the exact UI images & user profile info
const DEFAULT_CAMERAS: Camera[] = [
  {
    id: 1,
    name: "Canon EOS R5",
    brand: "Canon",
    category: "Mirrorless",
    sensor_type: "Full-Frame",
    description: "High-speed high-resolution mirrorless camera offering 45MP stills and 8K cinematic video recording.",
    rental_price: 2500,
    deposit: 10000,
    quantity: 5,
    available_qty: 4,
    status: "Available",
    image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Canon LP-E6NH Battery", "Battery Charger", "Neck Strap", "64GB CFexpress Card"],
    serial_no: "CR5A1265"
  },
  {
    id: 2,
    name: "Sony A7 IV",
    brand: "Sony",
    category: "Mirrorless",
    sensor_type: "Full-Frame",
    description: "The perfect hybrid digital camera. 33MP sensor, advanced real-time tracking, and beautiful 4K 60p recording.",
    rental_price: 2200,
    deposit: 9000,
    quantity: 8,
    available_qty: 8,
    status: "Available",
    image_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Sony NP-FZ100 Battery", "USB Charger", "Body Cap", "128GB SD Card"],
    serial_no: "SA7IV8521"
  },
  {
    id: 3,
    name: "Nikon Z8",
    brand: "Nikon",
    category: "Mirrorless",
    sensor_type: "Full-Frame",
    description: "Flagship performance in a compact body. 45.7MP stacked sensor, unmatched autofocus capability, and 8K internal recording.",
    rental_price: 2800,
    deposit: 11000,
    quantity: 4,
    available_qty: 3,
    status: "Available",
    image_url: "https://images.unsplash.com/photo-1502920917128-1da500764c6e?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Nikon EN-EL15c Battery", "Battery Charger", "64GB XQD Card"],
    serial_no: "NZ8B7854"
  },
  {
    id: 4,
    name: "Fujifilm X-T5",
    brand: "Fujifilm",
    category: "Mirrorless",
    sensor_type: "APS-C",
    description: "The ultimate photographer-centric camera. X-Trans CMOS 5 HR 40.2MP sensor, classic dial controls, and superb vintage design.",
    rental_price: 1800,
    deposit: 7000,
    quantity: 3,
    available_qty: 1,
    status: "Low Stock",
    image_url: "https://images.unsplash.com/photo-1510127852285-a08b174b1ecd?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Fujifilm NP-W235 Battery", "Power Adapter", "Shoulder Strap"],
    serial_no: "FXT5L4521"
  },
  {
    id: 5,
    name: "Sony ZV-E10",
    brand: "Sony",
    category: "Mirrorless",
    sensor_type: "APS-C",
    description: "Designed for creative vloggers and YouTubers. Interchangeable lenses, product showcase setting, high-quality audio recording.",
    rental_price: 1200,
    deposit: 5000,
    quantity: 6,
    available_qty: 6,
    status: "Available",
    image_url: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Sony NP-FW50 Battery", "Wind Screen", "USB-C Cable"],
    serial_no: "ZV10E3412"
  },
  {
    id: 6,
    name: "Blackmagic Pocket 6K",
    brand: "Blackmagic",
    category: "Cinema",
    sensor_type: "Super 35",
    description: "Pro cinema camera for breathtaking cinematic films. 6K recording, Canon EF lens mount, high dynamic range.",
    rental_price: 3200,
    deposit: 15000,
    quantity: 3,
    available_qty: 3,
    status: "Available",
    image_url: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Canon LP-E6 Battery x2", "Power Supply", "DaVinci Resolve License"],
    serial_no: "BMP6K9845"
  },
  {
    id: 7,
    name: "Nikon Z6 II",
    brand: "Nikon",
    category: "Mirrorless",
    sensor_type: "Full-Frame",
    description: "Versatile and secure full-frame mirrorless camera for professional photography, low-light tracking, and dual card slots.",
    rental_price: 2000,
    deposit: 8000,
    quantity: 4,
    available_qty: 4,
    status: "Available",
    image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop",
    accessories: ["Nikon EN-EL15c Battery", "Battery Charger", "Strap"],
    serial_no: "NZ6II8521"
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: 1,
    name: "Vijay Kumar",
    email: "customer@sddigitals.com",
    password_hash: "customer123", // For simplicity, we can do direct match or lightweight hash
    mobile: "9876543210",
    address: "Plot 45, Sector 18, Kharghar, Mumbai, Maharashtra - 410210",
    role: "customer",
    created_at: "2026-06-01T10:00:00Z"
  },
  {
    id: 2,
    name: "Super Admin",
    email: "admin@sddigitals.com",
    password_hash: "admin123",
    mobile: "9999999999",
    address: "SD Digitals HQ, Mumbai Store, Maharashtra - 400001",
    role: "admin",
    created_at: "2026-06-01T10:00:00Z"
  }
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 1,
    booking_no: "BK128",
    user_id: 1,
    camera_id: 1, // Canon EOS R5
    pickup_date: "2026-06-18",
    return_date: "2026-06-21",
    total_days: 3,
    pickup_location: "SD Digitals - Mumbai Store",
    return_location: "SD Digitals - Mumbai Store",
    need_tripod: true,
    need_battery: true,
    status: "Pending",
    payment_status: "Paid",
    rental_amount: 7500,
    addon_amount: 750, // (150 tripod + 100 battery) * 3 days = 750
    gst_amount: 1485, // 18% of room/rental + addons
    security_deposit: 10000,
    total_amount: 19735,
    created_at: "2026-06-11T10:30:00Z"
  },
  {
    id: 2,
    booking_no: "BK127",
    user_id: 1,
    camera_id: 2, // Sony A7 IV
    pickup_date: "2026-06-17",
    return_date: "2026-06-19",
    total_days: 2,
    pickup_location: "SD Digitals - Mumbai Store",
    return_location: "SD Digitals - Mumbai Store",
    need_tripod: false,
    need_battery: false,
    status: "Approved",
    payment_status: "Paid",
    rental_amount: 4400,
    addon_amount: 0,
    gst_amount: 792,
    security_deposit: 9000,
    total_amount: 14192,
    created_at: "2026-06-11T10:15:00Z"
  },
  {
    id: 3,
    booking_no: "BK126",
    user_id: 1,
    camera_id: 3, // Nikon Z8
    pickup_date: "2026-06-20",
    return_date: "2026-06-23",
    total_days: 3,
    pickup_location: "SD Digitals - Mumbai Store",
    return_location: "SD Digitals - Mumbai Store",
    need_tripod: false,
    need_battery: true,
    status: "Pending",
    payment_status: "Pending",
    rental_amount: 8400,
    addon_amount: 300,
    gst_amount: 1566,
    security_deposit: 11000,
    total_amount: 21266,
    created_at: "2026-06-11T09:45:00Z"
  },
  {
    id: 4,
    booking_no: "BK125",
    user_id: 1,
    camera_id: 7, // Nikon Z6 II (representing Canon 5D in image)
    pickup_date: "2026-06-16",
    return_date: "2026-06-18",
    total_days: 2,
    pickup_location: "SD Digitals - Mumbai Store",
    return_location: "SD Digitals - Mumbai Store",
    need_tripod: false,
    need_battery: false,
    status: "Returned",
    payment_status: "Paid",
    rental_amount: 4000,
    addon_amount: 0,
    gst_amount: 720,
    security_deposit: 8000,
    total_amount: 12720,
    created_at: "2026-06-10T09:30:00Z"
  },
  {
    id: 5,
    booking_no: "BK124",
    user_id: 1,
    camera_id: 2, // Sony A7 IV (representing A7 III in image)
    pickup_date: "2026-06-21",
    return_date: "2026-06-24",
    total_days: 3,
    pickup_location: "SD Digitals - Mumbai Store",
    return_location: "SD Digitals - Mumbai Store",
    need_tripod: false,
    need_battery: false,
    status: "Approved",
    payment_status: "Paid",
    rental_amount: 6600,
    addon_amount: 0,
    gst_amount: 1188,
    security_deposit: 9000,
    total_amount: 16788,
    created_at: "2026-06-11T09:10:00Z"
  }
];

const DEFAULT_QUOTATIONS: Quotation[] = [
  {
    id: 1,
    quote_no: "QT001",
    user_id: 1,
    camera_id: 6, // Blackmagic 6K
    pickup_date: "2026-06-25",
    return_date: "2026-06-30",
    custom_price: 2900, // Discounted from 3200
    estimated_amount: 14500,
    status: "Pending",
    valid_until: "2026-06-20",
    created_at: "2026-06-11T08:00:00Z"
  }
];

const DEFAULT_RETURNS: Return[] = [
  {
    id: 1,
    booking_id: 4, // Booking BK125 (Returned)
    return_date: "2026-06-11T09:45:00Z",
    checked_by_admin_id: 2,
    condition_rating: "Excellent",
    is_damaged: false,
    damage_description: "",
    repair_cost: 0
  }
];

const DEFAULT_DAMAGE_REPORTS: DamageReport[] = [
  {
    id: 1,
    return_id: 1,
    camera_id: 7,
    damage_description: "Minor hairline scratch on camera body, cosmetic only.",
    repair_cost: 500,
    status: "Repaired",
    created_at: "2026-06-11T09:10:00Z"
  }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    recipient_type: "admin",
    user_id: null,
    title: "New booking #BK128 received",
    message: "Customer Vijay Kumar submitted a booking request for Canon EOS R5.",
    is_read: false,
    created_at: "2026-06-11T10:30:00Z"
  },
  {
    id: 2,
    recipient_type: "admin",
    user_id: null,
    title: "Booking #BK127 approved",
    message: "Booking #BK127 has been successfully approved for Rahul Sharma.",
    is_read: false,
    created_at: "2026-06-11T10:15:00Z"
  },
  {
    id: 3,
    recipient_type: "admin",
    user_id: null,
    title: "Camera returned",
    message: "Nikon Z6 II has been safely returned and inspected.",
    is_read: false,
    created_at: "2026-06-11T09:45:00Z"
  },
  {
    id: 4,
    recipient_type: "admin",
    user_id: null,
    title: "Payment received",
    message: "Payment of ₹12,500 received from Amit Verma.",
    is_read: false,
    created_at: "2026-06-11T09:30:00Z"
  },
  {
    id: 5,
    recipient_type: "admin",
    user_id: null,
    title: "Damage report added",
    message: "Damage report added for Canon 24-70mm Lens (Booking #BK121).",
    is_read: false,
    created_at: "2026-06-11T09:10:00Z"
  }
];

const DEFAULT_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 1,
    actor_type: "customer",
    actor_id: 1,
    action: "CREATED_BOOKING",
    details: "Created booking BK128 for Canon EOS R5",
    created_at: "2026-06-11T10:30:00Z"
  },
  {
    id: 2,
    actor_type: "admin",
    actor_id: 2,
    action: "APPROVED_BOOKING",
    details: "Approved booking BK127 for Sony A7 IV",
    created_at: "2026-06-11T10:15:00Z"
  }
];

export class RelayDatabase {
  private state: DatabaseState;

  constructor() {
    this.state = {
      users: [...DEFAULT_USERS],
      cameras: [...DEFAULT_CAMERAS],
      bookings: [...DEFAULT_BOOKINGS],
      quotations: [...DEFAULT_QUOTATIONS],
      returns: [...DEFAULT_RETURNS],
      damageReports: [...DEFAULT_DAMAGE_REPORTS],
      notifications: [...DEFAULT_NOTIFICATIONS],
      activityLogs: [...DEFAULT_ACTIVITY_LOGS],
    };
    this.init();
  }

  private init() {
    try {
      const parentDir = path.dirname(DB_FILE_PATH);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }

      if (fs.existsSync(DB_FILE_PATH)) {
        const fileContent = fs.readFileSync(DB_FILE_PATH, 'utf8').trim();
        if (fileContent.length === 0) {
          this.save();
          return;
        }

        try {
          this.state = JSON.parse(fileContent);
        } catch (parseError) {
          console.warn('Invalid JSON database file detected, recreating default state:', parseError.message);
          this.save();
        }
      } else {
        this.save();
      }
    } catch (e) {
      console.error('Error initializing JSON database, falling back to in-memory: ', e);
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(this.state, null, 2), 'utf8');
    } catch (e) {
      console.error('Error saving JSON database state: ', e);
    }
  }

  // Users CRUD
  getUsers() { return this.state.users; }
  getUserById(id: number) { return this.state.users.find(u => u.id === id); }
  getUserByEmail(email: string) { return this.state.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  createUser(user: Omit<User, 'id' | 'created_at'>): User {
    const id = this.state.users.length > 0 ? Math.max(...this.state.users.map(u => u.id)) + 1 : 1;
    const newUser: User = {
      ...user,
      id,
      created_at: new Date().toISOString()
    };
    this.state.users.push(newUser);
    this.save();
    return newUser;
  }

  // Cameras CRUD
  getCameras() { return this.state.cameras; }
  getCameraById(id: number) { return this.state.cameras.find(c => c.id === id); }
  createCamera(camera: Omit<Camera, 'id'>): Camera {
    const id = this.state.cameras.length > 0 ? Math.max(...this.state.cameras.map(c => c.id)) + 1 : 1;
    const newCamera: Camera = { ...camera, id };
    this.state.cameras.push(newCamera);
    this.save();
    return newCamera;
  }
  updateCamera(id: number, cameraUpdate: Partial<Camera>): Camera | null {
    const index = this.state.cameras.findIndex(c => c.id === id);
    if (index === -1) return null;
    this.state.cameras[index] = { ...this.state.cameras[index], ...cameraUpdate };
    this.save();
    return this.state.cameras[index];
  }
  deleteCamera(id: number): boolean {
    const originalLength = this.state.cameras.length;
    this.state.cameras = this.state.cameras.filter(c => c.id !== id);
    const success = this.state.cameras.length < originalLength;
    if (success) this.save();
    return success;
  }

  // Bookings CRUD
  getBookings() { return this.state.bookings; }
  getBookingById(id: number) { return this.state.bookings.find(b => b.id === id); }
  createBooking(booking: Omit<Booking, 'id' | 'booking_no' | 'created_at'>): Booking {
    const id = this.state.bookings.length > 0 ? Math.max(...this.state.bookings.map(b => b.id)) + 1 : 1;
    const booking_no = `BK${120 + id}`;
    const newBooking: Booking = {
      ...booking,
      id,
      booking_no,
      created_at: new Date().toISOString()
    };
    this.state.bookings.push(newBooking);

    // Adjust camera available qty
    const camera = this.getCameraById(booking.camera_id);
    if (camera) {
      const isPickOrNow = booking.status === 'Active' || booking.status === 'Approved' || booking.status === 'Pending';
      if (isPickOrNow && camera.available_qty > 0) {
        camera.available_qty -= 1;
        if (camera.available_qty === 0) camera.status = 'Out of Stock';
        else if (camera.available_qty <= 2) camera.status = 'Low Stock';
        this.updateCamera(camera.id, { available_qty: camera.available_qty, status: camera.status });
      }
    }

    this.createNotification('admin', null, `New booking ${booking_no} received`, `Customer requested booking for ${camera?.name || 'Camera'}.`);
    this.createActivityLog('customer', booking.user_id, 'CREATED_BOOKING', `Created booking ${booking_no} for ${camera?.name || 'Camera'}`);

    this.save();
    return newBooking;
  }
  updateBooking(id: number, bookingUpdate: Partial<Booking>): Booking | null {
    const index = this.state.bookings.findIndex(b => b.id === id);
    if (index === -1) return null;
    
    const oldBooking = this.state.bookings[index];
    const newBooking = { ...oldBooking, ...bookingUpdate };
    this.state.bookings[index] = newBooking;

    // Handle returned status updating camera availability
    if (oldBooking.status !== 'Returned' && bookingUpdate.status === 'Returned') {
      const camera = this.getCameraById(oldBooking.camera_id);
      if (camera) {
        camera.available_qty = Math.min(camera.quantity, camera.available_qty + 1);
        camera.status = camera.available_qty <= 0 ? 'Out of Stock' : (camera.available_qty <= 2 ? 'Low Stock' : 'Available');
        this.updateCamera(camera.id, { available_qty: camera.available_qty, status: camera.status });
      }
    }

    this.save();
    return newBooking;
  }
  deleteBooking(id: number): boolean {
    const originalLength = this.state.bookings.length;
    this.state.bookings = this.state.bookings.filter(b => b.id !== id);
    const success = this.state.bookings.length < originalLength;
    if (success) this.save();
    return success;
  }

  // Quotations CRUD
  getQuotations() { return this.state.quotations; }
  createQuotation(quote: Omit<Quotation, 'id' | 'quote_no' | 'created_at'>): Quotation {
    const id = this.state.quotations.length > 0 ? Math.max(...this.state.quotations.map(q => q.id)) + 1 : 1;
    const quote_no = `QT${String(id).padStart(3, '0')}`;
    const newQuote: Quotation = {
      ...quote,
      id,
      quote_no,
      created_at: new Date().toISOString()
    };
    this.state.quotations.push(newQuote);
    this.save();
    return newQuote;
  }
  updateQuotation(id: number, quoteUpdate: Partial<Quotation>): Quotation | null {
    const index = this.state.quotations.findIndex(q => q.id === id);
    if (index === -1) return null;
    this.state.quotations[index] = { ...this.state.quotations[index], ...quoteUpdate };
    this.save();
    return this.state.quotations[index];
  }

  // Returns
  getReturns() { return this.state.returns; }
  createReturn(ret: Omit<Return, 'id' | 'return_date'>): Return {
    const id = this.state.returns.length > 0 ? Math.max(...this.state.returns.map(r => r.id)) + 1 : 1;
    const newReturn: Return = {
      ...ret,
      id,
      return_date: new Date().toISOString()
    };
    this.state.returns.push(newReturn);

    // Update corresponding booking to Returned
    this.updateBooking(ret.booking_id, { status: 'Returned' });

    // Create damage report if applicable
    if (ret.is_damaged) {
      const booking = this.getBookingById(ret.booking_id);
      if (booking) {
        this.createDamageReport({
          return_id: id,
          camera_id: booking.camera_id,
          damage_description: ret.damage_description,
          repair_cost: ret.repair_cost,
          status: 'Pending'
        });
      }
    }

    this.save();
    return newReturn;
  }

  // Damage Reports
  getDamageReports() { return this.state.damageReports; }
  createDamageReport(report: Omit<DamageReport, 'id' | 'created_at'>): DamageReport {
    const id = this.state.damageReports.length > 0 ? Math.max(...this.state.damageReports.map(d => d.id)) + 1 : 1;
    const newReport: DamageReport = {
      ...report,
      id,
      created_at: new Date().toISOString()
    };
    this.state.damageReports.push(newReport);

    // Set camera status to maintenance if severe damage
    if (report.repair_cost > 3000) {
      this.updateCamera(report.camera_id, { status: 'Maintenance' });
    }

    this.save();
    return newReport;
  }
  updateDamageReport(id: number, update: Partial<DamageReport>): DamageReport | null {
    const index = this.state.damageReports.findIndex(d => d.id === id);
    if (index === -1) return null;
    this.state.damageReports[index] = { ...this.state.damageReports[index], ...update };
    this.save();
    return this.state.damageReports[index];
  }

  // Notifications
  getNotifications() { return this.state.notifications; }
  createNotification(recipient: 'customer' | 'admin', userId: number | null, title: string, message: string): Notification {
    const id = this.state.notifications.length > 0 ? Math.max(...this.state.notifications.map(n => n.id)) + 1 : 1;
    const newNotif: Notification = {
      id,
      recipient_type: recipient,
      user_id: userId,
      title,
      message,
      is_read: false,
      created_at: new Date().toISOString()
    };
    this.state.notifications.unshift(newNotif); // latest first
    this.save();
    return newNotif;
  }
  markNotificationsAsRead(): void {
    this.state.notifications.forEach(n => n.is_read = true);
    this.save();
  }

  // Activity Logs
  getActivityLogs() { return this.state.activityLogs; }
  createActivityLog(actorType: 'customer' | 'admin', actorId: number, action: string, details: string): ActivityLog {
    const id = this.state.activityLogs.length > 0 ? Math.max(...this.state.activityLogs.map(a => a.id)) + 1 : 1;
    const newLog: ActivityLog = {
      id,
      actor_type: actorType,
      actor_id: actorId,
      action,
      details,
      created_at: new Date().toISOString()
    };
    this.state.activityLogs.unshift(newLog); // latest first
    this.save();
    return newLog;
  }

  clearAllBookings(): void {
    this.state.bookings = [];
    this.state.returns = [];
    this.state.damageReports = [];
    this.state.quotations = [];
    
    // Reset camera availability
    this.state.cameras.forEach(c => {
      c.available_qty = c.quantity;
      c.status = "Available";
    });
    
    this.createActivityLog('admin', 2, 'CLEAR_DATABASE', 'Admin cleared all dynamic rental bookings and reset camera stock quantities.');
    this.save();
  }

  resetToDefaults(): void {
    this.state = {
      users: [
        {
          id: 1,
          name: "Vijay Kumar",
          email: "customer@sddigitals.com",
          password_hash: "customer123",
          mobile: "9876543210",
          address: "Plot 45, Sector 18, Kharghar, Mumbai, Maharashtra - 410210",
          role: "customer",
          created_at: "2026-06-01T10:00:00Z"
        },
        {
          id: 2,
          name: "Super Admin",
          email: "admin@sddigitals.com",
          password_hash: "admin123",
          mobile: "9999999999",
          address: "SD Digitals HQ, Mumbai Store, Maharashtra - 400001",
          role: "admin",
          created_at: "2026-06-01T10:00:00Z"
        }
      ],
      cameras: [
        {
          id: 1,
          name: "Canon EOS R5",
          brand: "Canon",
          category: "Mirrorless",
          sensor_type: "Full-Frame",
          description: "High-speed high-resolution mirrorless camera offering 45MP stills and 8K cinematic video recording.",
          rental_price: 2500,
          deposit: 10000,
          quantity: 5,
          available_qty: 4,
          status: "Available",
          image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Canon LP-E6NH Battery", "Battery Charger", "Neck Strap", "64GB CFexpress Card"],
          serial_no: "CR5A1265"
        },
        {
          id: 2,
          name: "Sony A7 IV",
          brand: "Sony",
          category: "Mirrorless",
          sensor_type: "Full-Frame",
          description: "The perfect hybrid digital camera. 33MP sensor, advanced real-time tracking, and beautiful 4K 60p recording.",
          rental_price: 2200,
          deposit: 9000,
          quantity: 8,
          available_qty: 8,
          status: "Available",
          image_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Sony NP-FZ100 Battery", "USB Charger", "Body Cap", "128GB SD Card"],
          serial_no: "SA7IV8521"
        },
        {
          id: 3,
          name: "Nikon Z8",
          brand: "Nikon",
          category: "Mirrorless",
          sensor_type: "Full-Frame",
          description: "Flagship performance in a compact body. 45.7MP stacked sensor, unmatched autofocus capability, and 8K internal recording.",
          rental_price: 2800,
          deposit: 11000,
          quantity: 4,
          available_qty: 3,
          status: "Available",
          image_url: "https://images.unsplash.com/photo-1502920917128-1da500764c6e?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Nikon EN-EL15c Battery", "Battery Charger", "64GB XQD Card"],
          serial_no: "NZ8B7854"
        },
        {
          id: 4,
          name: "Fujifilm X-T5",
          brand: "Fujifilm",
          category: "Mirrorless",
          sensor_type: "APS-C",
          description: "The ultimate photographer-centric camera. X-Trans CMOS 5 HR 40.2MP sensor, classic dial controls, and superb vintage design.",
          rental_price: 1800,
          deposit: 7000,
          quantity: 3,
          available_qty: 1,
          status: "Low Stock",
          image_url: "https://images.unsplash.com/photo-1510127852285-a08b174b1ecd?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Fujifilm NP-W235 Battery", "Power Adapter", "Shoulder Strap"],
          serial_no: "FXT5L4521"
        },
        {
          id: 5,
          name: "Sony ZV-E10",
          brand: "Sony",
          category: "Mirrorless",
          sensor_type: "APS-C",
          description: "Designed for creative vloggers and YouTubers. Interchangeable lenses, product showcase setting, high-quality audio recording.",
          rental_price: 1200,
          deposit: 5000,
          quantity: 6,
          available_qty: 6,
          status: "Available",
          image_url: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Sony NP-FW50 Battery", "Wind Screen", "USB-C Cable"],
          serial_no: "ZV10E3412"
        },
        {
          id: 6,
          name: "Blackmagic Pocket 6K",
          brand: "Blackmagic",
          category: "Cinema",
          sensor_type: "Super 35",
          description: "Pro cinema camera for breathtaking cinematic films. 6K recording, Canon EF lens mount, high dynamic range.",
          rental_price: 3200,
          deposit: 15000,
          quantity: 3,
          available_qty: 3,
          status: "Available",
          image_url: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Canon LP-E6 Battery x2", "Power Supply", "DaVinci Resolve License"],
          serial_no: "BMP6K9845"
        },
        {
          id: 7,
          name: "Nikon Z6 II",
          brand: "Nikon",
          category: "Mirrorless",
          sensor_type: "Full-Frame",
          description: "Versatile and secure full-frame mirrorless camera for professional photography, low-light tracking, and dual card slots.",
          rental_price: 2000,
          deposit: 8000,
          quantity: 4,
          available_qty: 4,
          status: "Available",
          image_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop",
          accessories: ["Nikon EN-EL15c Battery", "Battery Charger", "Strap"],
          serial_no: "NZ6II8521"
        }
      ],
      bookings: [
        {
          id: 1,
          booking_no: "BK128",
          user_id: 1,
          camera_id: 1,
          pickup_date: "2026-06-18",
          return_date: "2026-06-21",
          total_days: 3,
          pickup_location: "SD Digitals - Mumbai Store",
          return_location: "SD Digitals - Mumbai Store",
          need_tripod: true,
          need_battery: true,
          status: "Pending",
          payment_status: "Paid",
          rental_amount: 7500,
          addon_amount: 750,
          gst_amount: 1485,
          security_deposit: 10000,
          total_amount: 19735,
          created_at: "2026-06-11T10:30:00Z"
        },
        {
          id: 2,
          booking_no: "BK127",
          user_id: 1,
          camera_id: 2,
          pickup_date: "2026-06-17",
          return_date: "2026-06-19",
          total_days: 2,
          pickup_location: "SD Digitals - Mumbai Store",
          return_location: "SD Digitals - Mumbai Store",
          need_tripod: false,
          need_battery: false,
          status: "Approved",
          payment_status: "Paid",
          rental_amount: 4400,
          addon_amount: 0,
          gst_amount: 792,
          security_deposit: 9000,
          total_amount: 14192,
          created_at: "2026-06-11T10:15:00Z"
        },
        {
          id: 3,
          booking_no: "BK126",
          user_id: 1,
          camera_id: 3,
          pickup_date: "2026-06-20",
          return_date: "2026-06-23",
          total_days: 3,
          pickup_location: "SD Digitals - Mumbai Store",
          return_location: "SD Digitals - Mumbai Store",
          need_tripod: false,
          need_battery: true,
          status: "Pending",
          payment_status: "Pending",
          rental_amount: 8400,
          addon_amount: 300,
          gst_amount: 1566,
          security_deposit: 11000,
          total_amount: 21266,
          created_at: "2026-06-11T09:45:00Z"
        },
        {
          id: 4,
          booking_no: "BK125",
          user_id: 1,
          camera_id: 7,
          pickup_date: "2026-06-16",
          return_date: "2026-06-18",
          total_days: 2,
          pickup_location: "SD Digitals - Mumbai Store",
          return_location: "SD Digitals - Mumbai Store",
          need_tripod: false,
          need_battery: false,
          status: "Returned",
          payment_status: "Paid",
          rental_amount: 4000,
          addon_amount: 0,
          gst_amount: 720,
          security_deposit: 8000,
          total_amount: 12720,
          created_at: "2026-06-10T09:30:00Z"
        },
        {
          id: 5,
          booking_no: "BK124",
          user_id: 1,
          camera_id: 2,
          pickup_date: "2026-06-21",
          return_date: "2026-06-24",
          total_days: 3,
          pickup_location: "SD Digitals - Mumbai Store",
          return_location: "SD Digitals - Mumbai Store",
          need_tripod: false,
          need_battery: false,
          status: "Approved",
          payment_status: "Paid",
          rental_amount: 6600,
          addon_amount: 0,
          gst_amount: 1188,
          security_deposit: 9000,
          total_amount: 16788,
          created_at: "2026-06-11T09:10:00Z"
        }
      ],
      quotations: [
        {
          id: 1,
          quote_no: "QT001",
          user_id: 1,
          camera_id: 6,
          pickup_date: "2026-06-25",
          return_date: "2026-06-30",
          custom_price: 2900,
          estimated_amount: 14500,
          status: "Pending",
          valid_until: "2026-06-20",
          created_at: "2026-06-11T08:00:00Z"
        }
      ],
      returns: [
        {
          id: 1,
          booking_id: 4,
          return_date: "2026-06-11T09:45:00Z",
          checked_by_admin_id: 2,
          condition_rating: "Excellent",
          is_damaged: false,
          damage_description: "",
          repair_cost: 0
        }
      ],
      damageReports: [
        {
          id: 1,
          return_id: 1,
          camera_id: 7,
          damage_description: "Minor hairline scratch on camera body, cosmetic only.",
          repair_cost: 500,
          status: "Repaired",
          created_at: "2026-06-11T09:10:00Z"
        }
      ],
      notifications: [],
      activityLogs: []
    };
    this.createActivityLog('admin', 2, 'RESET_DATABASE', 'Admin reset the system database back to the factory seeded defaults.');
    this.save();
  }
}

export const dbInstance = new RelayDatabase();
