import React, { useState, useEffect } from "react";
import { Search, Eye, X, BookOpen, AlertCircle, FileCheck, RefreshCw, PenTool, CheckCircle, PackageCheck, AlertTriangle, Trash2 } from "lucide-react";
import { Booking, Camera } from "../types";
import { api } from "../api";

interface AdminBookingsProps {
  selectedBookingId?: number | null;
  onClearSelectedId?: () => void;
}

export default function AdminBookings({ selectedBookingId, onClearSelectedId }: AdminBookingsProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [wiping, setWiping] = useState(false);

  // Custom alert & confirmation modal states
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    message: string;
    danger?: boolean;
    onConfirm: () => void;
  } | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToastMsg = (msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const requestConfirm = (title: string, message: string, danger: boolean, action: () => void) => {
    setConfirmConfig({ title, message, danger, onConfirm: action });
  };

  const handleDeleteBooking = (bId: number, bNo: string) => {
    requestConfirm(
      "Confirm Booking Deletion",
      `Are you sure you want to permanently delete booking ${bNo}? This will remove it from database logs and is irreversible.`,
      true,
      async () => {
        try {
          await api.deleteBooking(bId);
          showToastMsg(`Booking ${bNo} was successfully deleted.`, 'success');
          if (selectedBooking?.id === bId) {
            setSelectedBooking(null);
            if (onClearSelectedId) onClearSelectedId();
          }
          fetchBookings();
        } catch (e: any) {
          showToastMsg("Failed to delete booking: " + e.message, 'error');
        }
      }
    );
  };

  // Return equipment checklist inputs
  const [returnRating, setReturnRating] = useState<'Excellent' | 'Good' | 'Scratched' | 'Damaged'>('Excellent');
  const [isDamaged, setIsDamaged] = useState(false);
  const [damageDescription, setDamageDescription] = useState("");
  const [repairCost, setRepairCost] = useState(0);

  const handleClearBookings = () => {
    requestConfirm(
      "Wipe Active Bookings",
      "Are you absolutely sure you want to clear/delete all rental bookings? This resets camera stock counts and is irreversible.",
      true,
      async () => {
        setWiping(true);
        try {
          const res = await api.clearBookingsData();
          showToastMsg(res.message || "All bookings and transactions cleared successfully.", 'success');
          setSelectedBooking(null);
          if (onClearSelectedId) onClearSelectedId();
          await fetchBookings();
        } catch (e: any) {
          showToastMsg("Failed to clear bookings: " + e.message, 'error');
        } finally {
          setWiping(false);
        }
      }
    );
  };

  const handleResetDefaults = () => {
    requestConfirm(
      "Restore Default Records",
      "Are you sure you want to reset the entire database (users, cameras, quotes, damages) back to factory default seeded records? All custom-entered modifications will be replaced.",
      false,
      async () => {
        setWiping(true);
        try {
          const res = await api.resetDatabase();
          showToastMsg(res.message || "Database reset to system factory defaults successfully.", 'success');
          setSelectedBooking(null);
          if (onClearSelectedId) onClearSelectedId();
          await fetchBookings();
        } catch (e: any) {
          showToastMsg("Failed to reset database: " + e.message, 'error');
        } finally {
          setWiping(false);
        }
      }
    );
  };

  useEffect(() => {
    fetchBookings();
  }, [filterStatus]);

  useEffect(() => {
    if (selectedBookingId) {
      handleInspect(selectedBookingId);
    }
  }, [selectedBookingId, bookings]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const data = await api.getBookings();
      let filtered = data;
      if (filterStatus !== "All") {
        filtered = filtered.filter(b => b.status === filterStatus);
      }
      setBookings(filtered);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleInspect = async (bId: number) => {
    try {
      const bDetail = await api.getBookingById(bId);
      setSelectedBooking(bDetail);
    } catch (e) {
      console.error(e);
    }
  };

  const handleApprove = async (bId: number) => {
    try {
      await api.updateBookingStatus(bId, "Approved", "Paid");
      fetchBookings();
      handleInspect(bId);
      showToastMsg("Booking approved successfully!", "success");
    } catch (e) {
      showToastMsg("Error approving booking", "error");
    }
  };

  const handleCancel = async (bId: number) => {
    try {
      await api.updateBookingStatus(bId, "Cancelled", "Refunded");
      fetchBookings();
      handleInspect(bId);
      showToastMsg("Booking cancelled successfully.", "info");
    } catch (e) {
      showToastMsg("Error cancelling booking", "error");
    }
  };

  const handleReturnSubmission = async (bId: number) => {
    try {
      await api.submitReturn({
        booking_id: bId,
        return_date: new Date().toISOString().split('T')[0],
        condition_rating: returnRating,
        is_damaged: isDamaged,
        damage_description: damageDescription,
        repair_cost: Number(repairCost)
      });
      showToastMsg("Equipment return checklist verified and registered! Camera returned to available catalog pool.", "success");
      fetchBookings();
      handleInspect(bId);
    } catch (e: any) {
      showToastMsg("Error data submission return checklist: " + e.message, "error");
    }
  };

  // Filtration logic
  const searchedBookings = bookings.filter(b => {
    const q = search.toLowerCase();
    return (
      b.booking_no.toLowerCase().includes(q) ||
      (b.user?.name || "").toLowerCase().includes(q) ||
      (b.camera?.name || "").toLowerCase().includes(q) ||
      (b.camera?.serial_no || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-6 space-y-6 bg-slate-950 min-h-screen text-slate-100 relative z-10">
      
      {/* Table grid / Details split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT: BOOKINGS TABLE MODULE */}
        <div className="lg:col-span-8 bg-slate-900/40 border border-white/10 rounded-2xl p-5 shadow-lg backdrop-blur-md space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/5 pb-3">
            <div>
              <h1 className="text-xl font-bold font-display text-white tracking-tight text-white uppercase">Booking Management Console</h1>
              <p className="text-slate-400 text-xs mt-0.5">Control checkouts, checklist returns, security deposits reconciliation.</p>
            </div>
            <button 
              onClick={fetchBookings} 
              className="p-2 bg-slate-950/40 hover:bg-white/5 text-slate-400 hover:text-white rounded-xl border border-white/10 cursor-pointer transition-all hover:scale-105 active:scale-95"
              title="Reload feeds"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          {/* Admin Database Diagnostic utility panels */}
          <div className="bg-slate-950/50 p-4 border border-rose-500/15 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[9px] uppercase tracking-widest font-black text-rose-400 font-mono bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">Wipe Engine / Diagnostic Control</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold mt-1">
                Wipe all custom test records to start empty, or restore default sample booking data instantly.
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto shrink-0">
              <button
                disabled={wiping}
                onClick={handleClearBookings}
                className="w-full sm:w-auto px-4 py-2 bg-rose-950/30 hover:bg-rose-900/40 border border-rose-500/30 hover:border-rose-500/50 text-rose-300 hover:text-rose-100 text-[11px] font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-rose-950/10 disabled:opacity-40"
              >
                {wiping ? "Cleaning..." : "Wipe All Bookings"}
              </button>
              <button
                disabled={wiping}
                onClick={handleResetDefaults}
                className="w-full sm:w-auto px-4 py-2 bg-slate-950/40 hover:bg-white/5 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white text-[11px] font-bold rounded-xl transition-all cursor-pointer disabled:opacity-40"
              >
                Reset Default Seed
              </button>
            </div>
          </div>

          {/* Filtering Status Row Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex bg-slate-950/60 text-xs font-bold text-slate-400 rounded-xl p-1 shadow-inner border border-white/5">
              {["All", "Pending", "Approved", "Active", "Returned", "Cancelled"].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-2 rounded-lg cursor-pointer transition-all ${filterStatus === st ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "hover:text-slate-200"}`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* In-tab search bar */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search rentals, S/N, client name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl pl-9 pr-3.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 placeholder-slate-600 font-medium"
              />
            </div>
          </div>

          {/* Bookings table */}
          {loading ? (
            <div className="text-center py-10 space-y-2">
              <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin block mx-auto"></span>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider font-mono">Tapping rentals databases...</p>
            </div>
          ) : searchedBookings.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/40 border border-white/5 rounded-2xl max-w-sm mx-auto p-4">
              <BookOpen className="h-10 w-10 text-slate-600 mx-auto mb-2" />
              <h3 className="font-bold text-slate-300 text-sm">No matches found</h3>
              <p className="text-xs text-slate-500 mt-0.5">Adjust filter settings or try different keywords.</p>
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/30 text-slate-400 uppercase tracking-wider font-bold border-b border-white/5">
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Equipment</th>
                    <th className="p-3">Dates</th>
                    <th className="p-3">Billing</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {searchedBookings.map((b) => {
                    const activeSel = selectedBooking?.id === b.id;
                    const st = 
                      b.status === "Pending" ? "bg-amber-500/10 text-amber-300 border border-amber-500/20" :
                      b.status === "Approved" ? "bg-blue-500/10 text-blue-300 border border-blue-500/20" :
                      b.status === "Active" ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20" :
                      b.status === "Returned" ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" :
                      "bg-white/5 text-slate-300 border border-white/5";

                    return (
                      <tr key={b.id} className={`hover:bg-white/2 transition-colors ${activeSel ? "bg-blue-500/10 border-l-2 border-blue-500" : ""}`}>
                        <td className="p-3 font-bold text-blue-400 font-mono">{b.booking_no}</td>
                        <td className="p-3 font-semibold text-slate-200">{b.user?.name || "Rahul Kumar"}</td>
                        <td className="p-3">
                          <span className="block font-medium text-slate-200">{b.camera?.name}</span>
                          <span className="text-[10px] text-slate-500 block font-mono">S/N: {b.camera?.serial_no}</span>
                        </td>
                        <td className="p-3 font-medium text-slate-400 font-mono">{b.pickup_date} to {b.return_date}</td>
                        <td className="p-3 font-bold text-slate-100 font-mono">₹{(b.total_amount || 0).toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-lg border font-bold text-[10px] ${st}`}>{b.status}</span>
                        </td>
                         <td className="p-3 text-right">
                           <div className="flex items-center justify-end gap-1.5">
                             <button
                               onClick={() => handleInspect(b.id)}
                               className="p-1 px-2.5 bg-white/5 hover:bg-blue-600 hover:text-white text-slate-300 font-mono font-semibold rounded-lg border border-white/5 flex items-center gap-1 cursor-pointer transition-all"
                             >
                               <Eye className="h-3.5 w-3.5" /> inspect
                             </button>
                             <button
                               onClick={(e) => {
                                 e.stopPropagation();
                                 handleDeleteBooking(b.id, b.booking_no);
                               }}
                               className="p-1 px-2 bg-rose-950/40 hover:bg-rose-600 text-rose-300 hover:text-white rounded-lg border border-rose-500/20 hover:border-transparent cursor-pointer transition-all flex items-center gap-1 font-mono font-bold"
                               title="Delete booking"
                             >
                               <Trash2 className="h-3.5 w-3.5" /> delete
                             </button>
                           </div>
                         </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* RIGHT: DETAILS DRAWER PANEL */}
        <div className="lg:col-span-4 bg-slate-900/40 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-lg space-y-4 min-h-[400px]">
          {selectedBooking ? (
            <div className="space-y-4 animate-in slide-in-from-right-4 duration-200">
              {/* Drawer Top Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/25 px-2.5 py-1 rounded-full font-black tracking-wider uppercase font-mono">Order File</span>
                <button 
                  onClick={() => {
                    setSelectedBooking(null);
                    if (onClearSelectedId) onClearSelectedId();
                  }}
                  className="text-slate-500 hover:text-white p-1 hover:bg-white/5 rounded-full cursor-pointer transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Order Basic ID */}
              <div>
                <h3 className="font-black text-white text-lg leading-tight">Details: {selectedBooking.booking_no}</h3>
                <span className="text-[10px] text-slate-500 font-semibold block uppercase font-mono">Created on: {selectedBooking.created_at ? new Date(selectedBooking.created_at).toLocaleString() : "N/A"}</span>
              </div>

              {/* Customer summary */}
              <div className="bg-slate-950/50 p-3.5 rounded-xl border border-white/5 space-y-1.5">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Customer Details</span>
                <p className="font-bold text-slate-200 text-xs">{selectedBooking.user?.name || "Vijay Kumar"}</p>
                <p className="text-[11px] text-slate-400 leading-normal">{selectedBooking.user?.email || "customer@sddigitals.com"} | {selectedBooking.user?.mobile}</p>
              </div>

              {/* Camera equipment summary */}
              <div className="border border-white/5 bg-slate-950/40 rounded-xl p-3 flex gap-3 items-center">
                <img src={selectedBooking.camera?.image_url} alt="" className="h-10 w-14 object-contain" referrerPolicy="no-referrer" />
                <div className="flex-1 min-w-0">
                  <span className="text-[8px] text-slate-500 font-bold uppercase block font-mono">{selectedBooking.camera?.brand}</span>
                  <p className="font-bold text-xs text-white truncate">{selectedBooking.camera?.name}</p>
                  <span className="text-[10px] font-mono text-blue-400 font-bold block mt-0.5">S/N: {selectedBooking.camera?.serial_no}</span>
                </div>
              </div>

              {/* Invoice lines */}
              <div className="space-y-2 border-t border-dashed border-white/10 pt-3">
                <span className="text-[10px] text-slate-500 font-black uppercase block mb-1 font-mono">Invoice Inclusions</span>
                <div className="space-y-1.5 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Base rentals price ({selectedBooking.total_days} Days)</span>
                    <span className="font-medium text-slate-200">₹{selectedBooking.rental_amount}</span>
                  </div>
                  {selectedBooking.need_tripod && (
                    <div className="flex justify-between text-[11px]">
                      <span>Add-on Video Tripod inclusion</span>
                      <span className="font-medium text-slate-200">₹{selectedBooking.addon_amount ? (selectedBooking.addon_amount/2) : 450}</span>
                    </div>
                  )}
                  {selectedBooking.need_battery && (
                    <div className="flex justify-between text-[11px]">
                      <span>Add-on Extra Battery inclusion</span>
                      <span className="font-medium text-slate-200">₹{selectedBooking.addon_amount ? (selectedBooking.addon_amount/2) : 300}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-slate-300 border-t border-white/5 pt-1.5">
                    <span>Subtotal</span>
                    <span className="font-mono">₹{(selectedBooking.rental_amount + (selectedBooking.addon_amount || 0))}</span>
                  </div>
                  <div className="flex justify-between text-emerald-450 font-bold">
                    <span>Refundable Deposit</span>
                    <span className="font-mono">₹{selectedBooking.security_deposit}</span>
                  </div>
                  <div className="flex justify-between font-black text-blue-400 border-t border-white/5 pt-2 text-sm leading-none">
                    <span>Total Verified Paid</span>
                    <span className="font-mono">₹{selectedBooking.total_amount}</span>
                  </div>
                </div>
              </div>

              {/* Drawer States action block */}
              <div className="border-t border-white/5 pt-3.5 space-y-3">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Admin Control actions</span>
                
                {selectedBooking.status === "Pending" && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleCancel(selectedBooking.id)}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 font-mono py-2 rounded-xl text-xs transition-colors cursor-pointer"
                    >
                      Reject booking
                    </button>
                    <button
                      onClick={() => handleApprove(selectedBooking.id)}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold py-2 rounded-xl text-xs transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
                    >
                      Approve rental
                    </button>
                  </div>
                )}

                {selectedBooking.status === "Approved" && (
                  <button
                    onClick={() => {
                      // Promote to Active checkout
                      api.updateBookingStatus(selectedBooking.id, "Active").then(() => {
                        fetchBookings();
                        handleInspect(selectedBooking.id);
                      });
                    }}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-blue-500/10 cursor-pointer"
                  >
                    <FileCheck className="h-4 w-4" /> Issue Pickup Voucher
                  </button>
                )}

                {/* ACTIVE EQUIPMENT: MARK RETURNED WITH COMPLEX PHYSICAL CHECKLIST FORM */}
                {selectedBooking.status === "Active" && (
                  <div className="bg-slate-950/55 border border-white/5 p-4 rounded-2xl space-y-4">
                    <div className="flex items-center gap-1.5 text-xs font-black text-blue-400">
                      <PackageCheck className="h-4.5 w-4.5" />
                      <span>Verify Returned Equipments</span>
                    </div>

                    {/* Condition Selector */}
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Physical Rating Cond.</span>
                      <select
                        value={returnRating}
                        onChange={(e: any) => {
                          const val = e.target.value;
                          setReturnRating(val);
                          setIsDamaged(val === 'Scratched' || val === 'Damaged');
                        }}
                        className="w-full bg-slate-900 border border-white/10 rounded-xl p-1.5 text-xs text-white outline-none cursor-pointer"
                      >
                        <option value="Excellent" className="bg-slate-950 text-white">Excellent condition (No scratches)</option>
                        <option value="Good" className="bg-slate-950 text-white">Good condition (Minor usage marks)</option>
                        <option value="Scratched" className="bg-slate-950 text-white">Scratched frame or lens glass</option>
                        <option value="Damaged" className="bg-slate-950 text-white">Damaged, missing parts, or dented</option>
                      </select>
                    </div>

                    {/* Damage Toggle Box */}
                    {isDamaged && (
                      <div className="space-y-2.5 animate-in slide-in-from-top-1 duration-150 bg-red-500/10 p-2.5 border border-red-500/20 rounded-xl">
                        <div className="space-y-1">
                          <label className="text-[10px] text-red-300 font-bold uppercase block font-mono">Record Damage Description</label>
                          <input
                            type="text"
                            value={damageDescription}
                            onChange={(e) => setDamageDescription(e.target.value)}
                            placeholder="e.g. Lens glass surface scratched or battery compartment lid missing"
                            className="w-full bg-slate-900 border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-red-500"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] text-red-300 font-bold uppercase block font-mono">Estimated Repair Cost (₹)</label>
                          <input
                            type="number"
                            value={repairCost}
                            onChange={(e) => setRepairCost(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                          />
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => handleReturnSubmission(selectedBooking.id)}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-all shadow-lg shadow-emerald-500/10"
                    >
                      <CheckCircle className="h-4 w-4" /> Save Checklist & Return
                    </button>
                  </div>
                )}

                {selectedBooking.status === "Returned" && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl p-3.5 text-xs space-y-1">
                    <div className="flex items-center gap-1 font-bold">
                      <CheckCircle className="h-4 w-4 shrink-0 text-emerald-450" />
                      <span>Returned Verified Successfully!</span>
                    </div>
                    <p className="text-slate-400 leading-normal">
                      Security deposit was verified and reconciled. Fleet camera has been restocked and sanitized.
                    </p>
                  </div>
                )}

              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-center items-center text-center py-20 text-slate-500 space-y-2">
              <BookOpen className="h-10 w-10 text-slate-600 animate-bounce" />
              <h3 className="font-bold text-sm text-slate-350">No Booking Selected</h3>
              <p className="text-xs max-w-[200px] leading-relaxed mx-auto">Inspect a booking from the fleet table index to trigger actions.</p>
            </div>
          )}
        </div>

      </div>

      {/* Custom Confirmation Dialog Modal Overlay */}
      {confirmConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="space-y-1.5 font-sans">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <AlertTriangle className={`h-4 w-4 ${confirmConfig.danger ? "text-rose-500 font-bold animate-pulse" : "text-blue-400"}`} />
                {confirmConfig.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                {confirmConfig.message}
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmConfig(null)}
                className="px-4 py-2 bg-slate-950/40 hover:bg-white/5 border border-white/10 text-slate-300 hover:text-white text-[11px] font-bold rounded-xl cursor-pointer transition-all hover:scale-101"
              >
                No, cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmConfig.onConfirm();
                  setConfirmConfig(null);
                }}
                className={`px-4 py-2 text-[11px] font-bold rounded-xl cursor-pointer text-white shadow-lg transition-all ${
                  confirmConfig.danger 
                    ? "bg-rose-600 hover:bg-rose-500 shadow-rose-500/20" 
                    : "bg-blue-600 hover:bg-blue-500 shadow-blue-500/20"
                }`}
              >
                Yes, continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Toast Alert Notification popup */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900/95 backdrop-blur-md border border-white/15 px-4.5 py-3 rounded-2xl flex items-center gap-3 shadow-2xl max-w-sm animate-pulse">
          <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${toast.type === 'success' ? 'bg-emerald-500 animate-ping' : toast.type === 'error' ? 'bg-rose-500 animate-pulse' : 'bg-blue-500 animate-ping'}`} />
          <span className="text-xs font-bold text-slate-200">{toast.message}</span>
        </div>
      )}

    </div>
  );
}
