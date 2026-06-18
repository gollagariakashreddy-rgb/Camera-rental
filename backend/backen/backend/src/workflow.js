const db = require('./db');

/**
 * Calculates number of rental days.
 * Minimum charge is 1 day (same-day or overnight).
 */
function calculateRentalDays(startDateStr, endDateStr) {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  
  // Set times to midnight for date-only comparison
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const diffTime = end.getTime() - start.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 0 ? 1 : diffDays;
}

/**
 * Check if the equipment is already booked for overlapping dates
 */
function checkBookingConflict(equipmentId, startDateStr, endDateStr, excludeBookingId = null) {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  
  // Find bookings for the same equipment that are active/approved/pending
  const activeBookings = db.findMany("bookings", b => {
    if (b.equipment_id !== equipmentId) return false;
    if (excludeBookingId && b.id === excludeBookingId) return false;
    // Overlapping bookings cannot be cancelled or completed
    return ["pending", "approved", "active"].includes(b.status);
  });

  for (const b of activeBookings) {
    const bStart = new Date(b.start_date);
    const bEnd = new Date(b.end_date);
    
    // Overlap condition: (StartA <= EndB) and (EndA >= StartB)
    if (start <= bEnd && end >= bStart) {
      return b; // Conflict found
    }
  }

  return null; // No conflict
}

/**
 * Validates details and calculates totals for a new booking request.
 */
function validateAndCalculateBooking(data) {
  const { customer_name, customer_email, customer_phone, equipment_id, start_date, end_date } = data;

  if (!customer_name || !customer_email || !customer_phone || !equipment_id || !start_date || !end_date) {
    throw new Error("Missing required fields: customer_name, customer_email, customer_phone, equipment_id, start_date, end_date");
  }

  // Verify camera exists
  const gear = db.findOne("equipment", e => e.id === equipment_id);
  if (!gear) {
    throw new Error(`Equipment with ID ${equipment_id} not found.`);
  }

  if (gear.status === "maintenance") {
    throw new Error(`Equipment ${gear.name} is currently under maintenance.`);
  }

  // Date validations
  const start = new Date(start_date);
  const end = new Date(end_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (start < today) {
    throw new Error("Start date cannot be in the past.");
  }

  if (end <= start) {
    throw new Error("End date must be after start date.");
  }

  // Conflict detection
  const conflict = checkBookingConflict(equipment_id, start_date, end_date);
  if (conflict) {
    throw new Error(`Double Booking Conflict: Equipment is already reserved from ${conflict.start_date} to ${conflict.end_date} (Booking ID: ${conflict.id}).`);
  }

  // Pricing calculations
  const rentalDays = calculateRentalDays(start_date, end_date);
  const totalPrice = rentalDays * gear.day_rate;
  const depositAmount = gear.deposit_amount;

  return {
    equipment_name: gear.name,
    rental_days: rentalDays,
    total_price: totalPrice,
    deposit_amount: depositAmount
  };
}

/**
 * Helper to log messaging simulations
 */
function triggerNotification(channel, to, body) {
  const notifId = "nt_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  db.insert("notifications", {
    id: notifId,
    channel,
    to,
    body,
    timestamp: new Date().toISOString()
  });
}

/**
 * Processes status updates for bookings and coordinates physical gear availability.
 */
function processBookingStatus(bookingId, action, ownerAssigned = "Unassigned") {
  const booking = db.findOne("bookings", b => b.id === bookingId);
  if (!booking) {
    throw new Error(`Booking ${bookingId} not found.`);
  }

  let newStatus = booking.status;
  const gear = db.findOne("equipment", e => e.id === booking.equipment_id);

  switch (action) {
    case "approve":
      if (booking.status !== "pending") {
        throw new Error(`Cannot approve a booking in status: ${booking.status}`);
      }
      newStatus = "approved";
      
      triggerNotification(
        "WhatsApp",
        booking.customer_phone,
        `Hi ${booking.customer_name}, your booking request ${bookingId} for ${gear.name} has been APPROVED! Staff member ${ownerAssigned} will assist you with checkout. Please bring ₹${booking.deposit_amount} security deposit.`
      );
      break;

    case "cancel":
      if (["completed", "active"].includes(booking.status)) {
        throw new Error(`Cannot cancel a booking that is ${booking.status}`);
      }
      newStatus = "cancelled";

      // If gear was rented/blocked, reset it
      db.update("equipment", e => e.id === booking.equipment_id, { status: "available" });

      triggerNotification(
        "Email",
        booking.customer_email,
        `Booking Cancellation Confirmation: Your booking ${bookingId} has been successfully cancelled.`
      );
      break;

    case "checkout":
      if (booking.status !== "approved") {
        throw new Error(`Cannot checkout a booking. Current status must be approved.`);
      }
      newStatus = "active";
      
      // Update equipment physical status to rented
      db.update("equipment", e => e.id === booking.equipment_id, { status: "rented" });

      triggerNotification(
        "WhatsApp",
        booking.customer_phone,
        `Equipment Handover Complete: Booking ${bookingId} is now active. Enjoy your shoot! Expected return date is ${booking.end_date}.`
      );
      break;

    default:
      throw new Error(`Unknown booking process action: ${action}`);
  }

  // Save changes
  return db.update("bookings", b => b.id === bookingId, {
    status: newStatus,
    owner_assigned: ownerAssigned
  });
}

/**
 * Logs a returned camera and calculates damage settlements.
 */
function logReturn(data) {
  const { booking_id, return_date, condition, damage_notes, damage_charges } = data;

  if (!booking_id || !return_date || !condition) {
    throw new Error("Missing required fields: booking_id, return_date, condition");
  }

  const booking = db.findOne("bookings", b => b.id === booking_id);
  if (!booking) {
    throw new Error(`Booking ID ${booking_id} not found.`);
  }

  if (booking.status !== "active") {
    throw new Error(`Cannot return equipment for booking in status: ${booking.status}. It must be active.`);
  }

  const charges = parseFloat(damage_charges) || 0;
  if (charges < 0) {
    throw new Error("Damage charges cannot be negative.");
  }

  // Calculate refund
  const refundAmount = Math.max(0, booking.deposit_amount - charges);

  // Create return record
  const returnId = "rt_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  const returnLog = db.insert("returns", {
    id: returnId,
    booking_id,
    return_date,
    condition,
    damage_notes: damage_notes || "None",
    damage_charges: charges,
    deposit_refunded: refundAmount
  });

  // Update Booking Status to Completed
  db.update("bookings", b => b.id === booking_id, { status: "completed" });

  // Update Equipment Availability
  const nextEquipmentStatus = condition === "damaged" ? "maintenance" : "available";
  db.update("equipment", e => e.id === booking.equipment_id, { status: nextEquipmentStatus });

  // Notify customer
  triggerNotification(
    "WhatsApp",
    booking.customer_phone,
    `Return Confirmation: Equipment for booking ${booking_id} returned. Condition: ${condition.toUpperCase()}. Deposit Refunded: ₹${refundAmount}. Thank you for renting from SD Digitals!`
  );

  return returnLog;
}

module.exports = {
  calculateRentalDays,
  checkBookingConflict,
  validateAndCalculateBooking,
  processBookingStatus,
  logReturn,
  triggerNotification
};
