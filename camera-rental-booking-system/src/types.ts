export interface User {
  id: number;
  name: string;
  email: string;
  mobile: string;
  address: string;
  role: 'customer' | 'admin';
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
  camera_id: number;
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
  rental_amount: number;
  addon_amount: number;
  gst_amount: number;
  security_deposit: number;
  total_amount: number;
  camera?: Camera | null;
  user?: {
    id: number;
    name: string;
    email: string;
    mobile: string;
  } | null;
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
  camera?: Camera | null;
  user?: {
    name: string;
    email: string;
  } | null;
}

export interface ReturnRecord {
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
  camera?: Camera | null;
}

export interface ActivityLog {
  id: number;
  actor_type: 'customer' | 'admin';
  actor_id: number;
  action: string;
  details: string;
  created_at: string;
}

export interface AppNotification {
  id: number;
  recipient_type: 'customer' | 'admin';
  user_id: number | null;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
