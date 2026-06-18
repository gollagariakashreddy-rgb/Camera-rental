-- 
-- SD DIGITALS CAMERA RENTAL SYSTEM
-- Professional MySQL Schema
-- 

CREATE DATABASE IF NOT EXISTS sddigitals_rental;
USE sddigitals_rental;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    mobile VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    role VARCHAR(50) DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin', -- 'super_admin', 'regular_admin'
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_admin_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Cameras Inventory Table
CREATE TABLE IF NOT EXISTS cameras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL, -- 'DSLR', 'Mirrorless', 'Cinema', 'Lenses'
    sensor_type VARCHAR(100),
    description TEXT,
    rental_price DECIMAL(10, 2) NOT NULL, -- Daily cost
    deposit DECIMAL(10, 2) NOT NULL, -- Refundable deposit
    quantity INT NOT NULL DEFAULT 1,
    available_qty INT NOT NULL DEFAULT 1,
    status VARCHAR(50) DEFAULT 'Available', -- 'Available', 'Low Stock', 'Out of Stock', 'Maintenance'
    image_url TEXT,
    accessories TEXT, -- JSON array of included items e.g. ["Battery", "Charger", "Strap"]
    serial_no VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_camera_brand (brand),
    INDEX idx_camera_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_no VARCHAR(100) NOT NULL UNIQUE, -- e.g. BK128
    user_id INT NOT NULL,
    pickup_date DATE NOT NULL,
    return_date DATE NOT NULL,
    total_days INT NOT NULL,
    pickup_location VARCHAR(255) NOT NULL,
    return_location VARCHAR(255) NOT NULL,
    need_tripod BOOLEAN DEFAULT FALSE,
    need_battery BOOLEAN DEFAULT FALSE,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Approved', 'Active' (Picked Up), 'Returned', 'Cancelled'
    payment_status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Paid', 'Refunded'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_booking_no (booking_no),
    INDEX idx_booking_dates (pickup_date, return_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Booking Items Table (Relation table to support multi-item bookings)
CREATE TABLE IF NOT EXISTS booking_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    camera_id INT NOT NULL,
    price_per_day DECIMAL(10, 2) NOT NULL,
    quantity INT DEFAULT 1,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (camera_id) REFERENCES cameras(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Quotations Table (For customized pricing requests)
CREATE TABLE IF NOT EXISTS quotations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quote_no VARCHAR(100) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    camera_id INT NOT NULL,
    pickup_date DATE NOT NULL,
    return_date DATE NOT NULL,
    custom_price DECIMAL(10, 2),
    estimated_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Approved', 'Sent', 'Expired'
    valid_until DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (camera_id) REFERENCES cameras(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Invoices Table 
CREATE TABLE IF NOT EXISTS invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_no VARCHAR(100) NOT NULL UNIQUE,
    booking_id INT NOT NULL,
    rental_amount DECIMAL(10, 2) NOT NULL,
    addon_amount DECIMAL(10, 2) DEFAULT 0.00,
    security_deposit DECIMAL(10, 2) NOT NULL,
    gst_amount DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    transaction_id VARCHAR(255) NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(100) NOT NULL, -- 'Card', 'UPI', 'NetBanking'
    status VARCHAR(50) DEFAULT 'Success', -- 'Success', 'Failed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Returns Table (To track camera equipment return and check state)
CREATE TABLE IF NOT EXISTS returns (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    return_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    checked_by_admin INT,
    condition_rating VARCHAR(50) NOT NULL, -- 'Excellent', 'Good', 'Scratched', 'Damaged'
    is_damaged BOOLEAN DEFAULT FALSE,
    damage_description TEXT,
    repair_cost DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (checked_by_admin) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Damage Reports Table
CREATE TABLE IF NOT EXISTS damage_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    return_id INT NOT NULL,
    camera_id INT NOT NULL,
    damage_description TEXT NOT NULL,
    images TEXT, -- JSON array of URLs
    repair_cost DECIMAL(10, 2) DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Under Repair', 'Repaired', 'Written Off'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE,
    FOREIGN KEY (camera_id) REFERENCES cameras(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipient_type VARCHAR(50) NOT NULL, -- 'customer', 'admin'
    user_id INT, -- NULL if global or for admin
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. Activity Logs Table (Audit trail)
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    actor_type VARCHAR(50) NOT NULL, -- 'customer', 'admin'
    actor_id INT NOT NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- 
-- SEED INITIAL DATA FOR THE APP
-- 

INSERT INTO admins (name, email, password_hash, role) VALUES
('Super Admin', 'admin@sddigitals.com', '$2b$10$vY3Fp6mS7XGk1ZHe0XoF7uK677tZcZ4jU987M654Y321SdfGhJkL', 'super_admin');

INSERT INTO users (name, email, password_hash, mobile, address, role) VALUES
('Vijay Kumar', 'customer@sddigitals.com', '$2b$10$vY3Fp6mS7XGk1ZHe0XoF7uK677tZcZ4jU987M654Y321SdfGhJkL', '9876543210', 'Plot 45, Sector 18, Kharghar, Mumbai, Maharashtra - 410210', 'customer');

INSERT INTO cameras (name, brand, category, sensor_type, description, rental_price, deposit, quantity, available_qty, status, image_url, accessories, serial_no) VALUES
('Canon EOS R5', 'Canon', 'Mirrorless', 'Full-Frame', 'High-speed high-resolution mirrorless camera offering 45MP stills and 8K cinematic video recording.', 2500.00, 10000.00, 5, 4, 'Available', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop', '["Canon LP-E6NH Battery", "Battery Charger", "Neck Strap", "64GB CFexpress Card"]', 'CR5A1265'),
('Sony A7 IV', 'Sony', 'Mirrorless', 'Full-Frame', 'The perfect hybrid digital camera. 33MP sensor, advanced real-time tracking, and beautiful 4K 60p recording.', 2200.00, 9000.00, 8, 8, 'Available', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop', '["Sony NP-FZ100 Battery", "USB Charger", "Body Cap", "128GB SD Card"]', 'SA7IV8521'),
('Nikon Z8', 'Nikon', 'Mirrorless', 'Full-Frame', 'Flagship performance in a compact body. 45.7MP stacked sensor, unmatched autofocus capability, and 8K internal recording.', 2800.00, 11000.00, 4, 3, 'Available', 'https://images.unsplash.com/photo-1502920917128-1da500764c6e?q=80&w=2000&auto=format&fit=crop', '["Nikon EN-EL15c Battery", "Battery Charger", "HDMI/USB Cable Clip", "64GB XQD Card"]', 'NZ8B7854'),
('Fujifilm X-T5', 'Fujifilm', 'Mirrorless', 'APS-C', 'The ultimate photographer-centric camera. X-Trans CMOS 5 HR 40.2MP sensor, classic dial controls, and superb vintage design.', 1800.00, 7000.00, 3, 1, 'Low Stock', 'https://images.unsplash.com/photo-1510127852285-a08b174b1ecd?q=80&w=2000&auto=format&fit=crop', '["Fujifilm NP-W235 Battery", "Power Adapter", "Shoulder Strap"]', 'FXT5L4521'),
('Sony ZV-E10', 'Sony', 'Mirrorless', 'APS-C', 'Designed for creative vloggers and YouTubers. Interchangeable lenses, product showcase setting, high-quality audio recording.', 1200.00, 5000.00, 6, 6, 'Available', 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=2000&auto=format&fit=crop', '["Sony NP-FW50 Battery", "Wind Screen", "USB-C Cable"]', 'ZV10E3412'),
('Blackmagic Pocket Cinema Camera 6K', 'Blackmagic', 'Cinema', 'Super 35', 'Pro cinema camera for breathtaking cinematic films. 6K recording, Canon EF lens mount, high dynamic range of 13 stops.', 3200.00, 15000.00, 3, 3, 'Available', 'https://images.unsplash.com/photo-1495707902641-75cac588d2e9?q=80&w=2000&auto=format&fit=crop', '["Canon LP-E6 Battery x2", "Power Supply", "DaVinci Resolve Activation"]', 'BMP6K9845'),
('Nikon Z6 II', 'Nikon', 'Mirrorless', 'Full-Frame', 'Versatile and secure full-frame mirrorless camera for professional photography, low-light performance, and dual processors.', 2000.00, 8000.00, 4, 4, 'Available', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop', '["Nikon EN-EL15c Battery", "Battery Charger", "Strap"]', 'NZ6II8521');
