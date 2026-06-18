import { Camera, Booking, Quotation, ReturnRecord, DamageReport, ActivityLog, AppNotification } from "./types";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const apiUrl = (path: string) => `${API_BASE_URL}${path}`;

export const api = {
  // Authentication
  async login(email: string, password: string) {
    const res = await fetch(apiUrl("/api/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Login failed");
    }
    return res.json();
  },

  async register(payload: any) {
    const res = await fetch(apiUrl("/api/auth/register"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Registration failed");
    }
    return res.json();
  },

  async logout() {
    return fetch(apiUrl("/api/auth/logout"), { method: "POST" }).then(r => r.json());
  },

  // Cameras
  async getCameras(filters?: { brand?: string; category?: string; search?: string; sortBy?: string }) {
    const params = new URLSearchParams();
    if (filters?.brand) params.append("brand", filters.brand);
    if (filters?.category) params.append("category", filters.category);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.sortBy) params.append("sortBy", filters.sortBy);

    const res = await fetch(apiUrl(`/api/cameras?${params.toString()}`));
    return res.json() as Promise<Camera[]>;
  },

  async getCameraById(id: number) {
    const res = await fetch(apiUrl(`/api/cameras/${id}`));
    if (!res.ok) throw new Error("Camera not found");
    return res.json() as Promise<Camera>;
  },

  async createCamera(camera: any) {
    const res = await fetch(apiUrl("/api/cameras"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(camera)
    });
    if (!res.ok) throw new Error("Failed to create camera");
    return res.json() as Promise<Camera>;
  },

  async updateCamera(id: number, camera: any) {
    const res = await fetch(apiUrl(`/api/cameras/${id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(camera)
    });
    if (!res.ok) throw new Error("Failed to update camera");
    return res.json() as Promise<Camera>;
  },

  async deleteCamera(id: number) {
    const res = await fetch(apiUrl(`/api/cameras/${id}`), { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete camera");
    return res.json();
  },

  // Bookings
  async createBooking(payload: any) {
    const res = await fetch(apiUrl("/api/bookings"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Booking failed");
    }
    return res.json() as Promise<Booking>;
  },

  async getBookings(role?: string, userId?: number) {
    const params = new URLSearchParams();
    if (role) params.append("role", role);
    if (userId) params.append("user_id", userId.toString());

    const res = await fetch(apiUrl(`/api/bookings?${params.toString()}`));
    return res.json() as Promise<Booking[]>;
  },

  async getBookingById(id: number) {
    const res = await fetch(apiUrl(`/api/bookings/${id}`));
    return res.json() as Promise<Booking>;
  },

  async updateBookingStatus(id: number, status: string, payment_status?: string) {
    const res = await fetch(apiUrl(`/api/bookings/${id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, payment_status })
    });
    if (!res.ok) throw new Error("Failed to update booking status");
    return res.json() as Promise<Booking>;
  },

  async deleteBooking(id: number) {
    const res = await fetch(apiUrl(`/api/bookings/${id}`), { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete booking");
    return res.json();
  },

  // Quotations
  async requestQuotation(payload: any) {
    const res = await fetch(apiUrl("/api/quotations"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return res.json() as Promise<Quotation>;
  },

  async getQuotations() {
    const res = await fetch(apiUrl("/api/quotations"));
    return res.json() as Promise<Quotation[]>;
  },

  async updateQuotation(id: number, payload: any) {
    const res = await fetch(apiUrl(`/api/quotations/${id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return res.json() as Promise<Quotation>;
  },

  // Returns / Damage Reports
  async submitReturn(payload: any) {
    const res = await fetch(apiUrl("/api/returns"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Failed to submit return checklist");
    return res.json() as Promise<ReturnRecord>;
  },

  async getDamageReports() {
    const res = await fetch(apiUrl("/api/damage-reports"));
    return res.json() as Promise<DamageReport[]>;
  },

  async updateDamageReport(id: number, payload: any) {
    const res = await fetch(apiUrl(`/api/damage-reports/${id}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return res.json() as Promise<DamageReport>;
  },

  // Reports / Analytics
  async getRevenueReport() {
    const res = await fetch(apiUrl("/api/reports/revenue"));
    return res.json() as Promise<{ totalRevenue: number; chartData: { date: string; amount: number }[] }>;
  },

  async getBookingsReport() {
    const res = await fetch(apiUrl("/api/reports/bookings"));
    return res.json() as Promise<{
      total: number;
      pending: number;
      approved: number;
      active: number;
      returned: number;
      cancelled: number;
    }>;
  },

  async getCustomersReport() {
    const res = await fetch(apiUrl("/api/reports/customers"));
    return res.json() as Promise<any[]>;
  },

  async getActivityLogs() {
    const res = await fetch(apiUrl("/api/activity-logs"));
    return res.json() as Promise<ActivityLog[]>;
  },

  async getNotifications() {
    const res = await fetch(apiUrl("/api/notifications"));
    return res.json() as Promise<AppNotification[]>;
  },

  async markNotificationsRead() {
    return fetch(apiUrl("/api/notifications/read"), { method: "POST" });
  },

  // AI Assistant Chatbot
  async askBot(question: string) {
    const res = await fetch(apiUrl("/api/faq"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    if (!res.ok) throw new Error("AI query failed");
    return res.json() as Promise<{ answer: string; model: string }>;
  },

  // Database Diagnostics and System Reset functions
  async clearBookingsData() {
    const res = await fetch(apiUrl("/api/db/clear-bookings"), { method: "POST" });
    if (!res.ok) throw new Error("Failed to clear bookings database");
    return res.json() as Promise<{ success: boolean; message: string }>;
  },

  async resetDatabase() {
    const res = await fetch(apiUrl("/api/db/reset"), { method: "POST" });
    if (!res.ok) throw new Error("Failed to reset database");
    return res.json() as Promise<{ success: boolean; message: string }>;
  }
};
