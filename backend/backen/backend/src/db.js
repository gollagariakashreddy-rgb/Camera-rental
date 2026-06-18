const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed data
const SEED_DATA = {
  users: [
    {
      id: "user_admin",
      email: "admin@sddigitals.com",
      password: "sddigitals123",
      name: "Admin User",
      role: "admin",
      created_at: new Date().toISOString()
    },
    {
      id: "user_customer",
      email: "customer@sddigitals.com",
      password: "sddigitals123",
      name: "John Customer",
      role: "customer",
      created_at: new Date().toISOString()
    }
  ],
  equipment: [
    {
      id: "eq_01",
      name: "Sony FX3 Cinema Camera",
      category: "Camera",
      day_rate: 1500,
      deposit_amount: 5000,
      status: "available",
      serial_no: "SONYFX3-99211"
    },
    {
      id: "eq_02",
      name: "Canon EOS R5 Mirrorless",
      category: "Camera",
      day_rate: 1200,
      deposit_amount: 4000,
      status: "available",
      serial_no: "CANONR5-88124"
    },
    {
      id: "eq_03",
      name: "RED Komodo 6K Starter Kit",
      category: "Camera",
      day_rate: 4500,
      deposit_amount: 15000,
      status: "available",
      serial_no: "REDKMD-77312"
    },
    {
      id: "eq_04",
      name: "DJI Ronin RS3 Pro Gimbal",
      category: "Stabilizer",
      day_rate: 600,
      deposit_amount: 2000,
      status: "available",
      serial_no: "DJIRS3P-55411"
    }
  ],
  bookings: [],
  returns: [],
  quotations: [],
  chat_history: [],
  notifications: []
};

class Database {
  constructor() {
    this.cache = {};
    this.init();
  }

  init() {
    // Load each collection or write seeds if empty
    Object.keys(SEED_DATA).forEach(collection => {
      const filePath = path.join(DATA_DIR, `${collection}.json`);
      if (!fs.existsSync(filePath)) {
        this.cache[collection] = SEED_DATA[collection];
        this.saveCollection(collection);
      } else {
        try {
          const content = fs.readFileSync(filePath, 'utf8');
          this.cache[collection] = JSON.parse(content);
        } catch (e) {
          console.error(`Error loading database collection: ${collection}. Resetting to seed.`, e);
          this.cache[collection] = SEED_DATA[collection];
          this.saveCollection(collection);
        }
      }
    });
  }

  saveCollection(collection) {
    const filePath = path.join(DATA_DIR, `${collection}.json`);
    fs.writeFileSync(filePath, JSON.stringify(this.cache[collection], null, 2), 'utf8');
  }

  // Generic helper operations
  findMany(collection, filterFn = null) {
    let items = this.cache[collection] || [];
    if (filterFn) {
      items = items.filter(filterFn);
    }
    return JSON.parse(JSON.stringify(items)); // return deep copy
  }

  findOne(collection, filterFn) {
    const items = this.cache[collection] || [];
    const item = items.find(filterFn);
    return item ? JSON.parse(JSON.stringify(item)) : null;
  }

  insert(collection, data) {
    if (!this.cache[collection]) {
      this.cache[collection] = [];
    }
    const record = { ...data };
    this.cache[collection].push(record);
    this.saveCollection(collection);
    return JSON.parse(JSON.stringify(record));
  }

  update(collection, filterFn, updateData) {
    const items = this.cache[collection] || [];
    const idx = items.findIndex(filterFn);
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...updateData };
      this.saveCollection(collection);
      return JSON.parse(JSON.stringify(items[idx]));
    }
    return null;
  }

  delete(collection, filterFn) {
    const items = this.cache[collection] || [];
    const initialLen = items.length;
    this.cache[collection] = items.filter(item => !filterFn(item));
    if (this.cache[collection].length !== initialLen) {
      this.saveCollection(collection);
      return true;
    }
    return false;
  }
}

module.exports = new Database();
