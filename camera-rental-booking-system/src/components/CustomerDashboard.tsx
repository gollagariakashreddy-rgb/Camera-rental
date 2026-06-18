import React, { useState, useEffect } from "react";
import { DollarSign, FileClock, Clock, CheckCircle, Send, AlertCircle, ShoppingBag, Eye, HelpCircle } from "lucide-react";
import { Booking, Quotation, Camera, User } from "../types";
import { api } from "../api";

interface CustomerDashboardProps {
  user: User | null;
  onNavigateToCameras: () => void;
}

export default function CustomerDashboard({ user, onNavigateToCameras }: CustomerDashboardProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);

  // Quote form state
  const [selectedCameraId, setSelectedCameraId] = useState<number>(1);
  const [startDate, setStartDate] = useState("2026-06-25");
  const [endDate, setEndDate] = useState("2026-06-28");
  const [customPrice, setCustomPrice] = useState(0);
  const [submittingQuote, setSubmittingQuote] = useState(false);

  // Stats
  const [totalSpent, setTotalSpent] = useState(0);

  // In-app toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    loadCustomerData();
  }, [user]);

  const loadCustomerData = async () => {
    setLoading(true);
    try {
      const uId = user?.id || 1;
      
      // Fetch bookings, quotes, and cameras
      const bList = await api.getBookings("customer", uId);
      setBookings(bList);

      const qList = await api.getQuotations();
      // Filter for customer
      setQuotations(qList.filter(q => q.user_id === uId));

      const camList = await api.getCameras();
      setCameras(camList);
      if (camList.length > 0) {
        setSelectedCameraId(camList[0].id);
      }

      // Compute spend
      const resolvedSpent = bList
        .filter(b => b.status !== "Cancelled")
        .reduce((sum, b) => sum + (b.total_amount || 0), 0);
      setTotalSpent(resolvedSpent);

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingQuote(true);
    try {
      await api.requestQuotation({
        user_id: user?.id || 1,
        camera_id: selectedCameraId,
        pickup_date: startDate,
        return_date: endDate,
        custom_price: customPrice > 0 ? Number(customPrice) : null
      });
      showToast("Quotation request submitted! SD Digitals agents will review your request and issue specialized rates.");
      loadCustomerData();
    } catch (e) {
      showToast("Error issuing quotation. Please check your network and parameters.");
    } finally {
      setSubmittingQuote(false);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-transparent min-h-screen relative z-10">
      
      {/* Top Welcome Title */}
      <div className="border-b border-white/10 pb-5">
        <h1 className="text-2xl font-bold font-display text-white tracking-tight uppercase">MY RENTAL STATION</h1>
        <p className="text-slate-400 text-xs">Manage active reservations, request custom quotations and see your billing statements.</p>
      </div>

      {/* Stats summary banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-3">
          <div className="bg-blue-500/15 p-2.5 rounded-xl text-blue-400">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Total System Investment</span>
            <span className="text-lg font-black text-white block mt-0.5">₹{totalSpent.toLocaleString()}</span>
            <span className="text-[10px] text-slate-500 font-medium font-sans">All rentals & refundable deposits</span>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-3">
          <div className="bg-indigo-500/15 p-2.5 rounded-xl text-indigo-400">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Active Reservations</span>
            <span className="text-lg font-black text-white block mt-0.5">
              {bookings.filter(b => b.status === "Approved" || b.status === "Active").length} Units
            </span>
            <span className="text-[10px] text-blue-400 font-semibold font-sans">Ready for pickup or active</span>
          </div>
        </div>

        <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center gap-3">
          <div className="bg-amber-500/15 p-2.5 rounded-xl text-amber-400">
            <FileClock className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Quotations Sent</span>
            <span className="text-lg font-black text-white block mt-0.5">{quotations.length} Requests</span>
            <span className="text-[10px] text-amber-400 font-semibold font-sans">Specialized custom budgets</span>
          </div>
        </div>
      </div>

      {/* Grid layouts: Bookings table list + Custom Quotation generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT PANEL: ACTIVE & HISTORIC RESERVATIONS */}
        <div className="lg:col-span-8 bg-slate-900/40 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-lg space-y-4">
          <div>
            <h2 className="font-bold text-white text-sm border-b border-white/5 pb-2 uppercase tracking-wide">Your Rental Orders</h2>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <span className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin inline-block"></span>
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/40 border border-white/5 rounded-2xl max-w-sm mx-auto backdrop-blur-md">
              <ShoppingBag className="h-10 w-10 text-slate-600 mx-auto mb-2" />
              <h3 className="font-bold text-slate-300 text-sm">No reservations listed yet</h3>
              <p className="text-xs text-slate-500 mt-0.5">Ready to record video or snap portraits?</p>
              <button 
                onClick={onNavigateToCameras}
                className="mt-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-full cursor-pointer transition-all shadow-md shadow-blue-500/20 font-mono"
              >
                Browse Our Fleets
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map(b => {
                const sColor = 
                  b.status === "Pending" ? "bg-amber-500/15 text-amber-450 border border-amber-500/20" :
                  b.status === "Approved" ? "bg-blue-500/15 text-blue-450 border border-blue-500/20" :
                  b.status === "Active" ? "bg-rose-500/15 text-rose-450 border border-rose-550/20" :
                  b.status === "Returned" ? "bg-emerald-500/15 text-emerald-455 border border-emerald-500/20" :
                  "bg-slate-950/40 text-slate-400 border border-white/5";

                return (
                  <div key={b.id} className="border border-white/5 bg-slate-950/20 rounded-2xl p-4 hover:border-white/10 transition-all duration-300 relative grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    
                    {/* Item Thumbnail */}
                    <div className="md:col-span-2 bg-slate-950/80 rounded-xl border border-white/5 p-2 flex items-center justify-center">
                      <img src={b.camera?.image_url} alt="" className="h-10 object-contain" referrerPolicy="no-referrer" />
                    </div>

                    {/* Camera Model */}
                    <div className="md:col-span-4 min-w-0">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">{b.camera?.brand}</span>
                      <h4 className="font-bold text-xs text-white truncate leading-tight mt-0.5">{b.camera?.name}</h4>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[10px] text-blue-400 font-mono font-bold">Code: {b.booking_no}</span>
                      </div>
                    </div>

                    {/* Rented period */}
                    <div className="md:col-span-3 text-xs">
                      <span className="text-slate-550 block uppercase font-bold text-[9px] tracking-wider leading-none font-mono">Rental Dates</span>
                      <p className="font-semibold text-slate-300 mt-1 leading-none">{b.pickup_date} to {b.return_date}</p>
                      <span className="text-[10px] text-slate-500 mt-1 block">({b.total_days} total days rented)</span>
                    </div>

                    {/* Costing */}
                    <div className="md:col-span-2 text-xs">
                      <span className="text-slate-550 block uppercase font-bold text-[9px] tracking-wider leading-none font-mono">Total Paid</span>
                      <p className="font-extrabold text-blue-400 mt-1 text-sm leading-none">₹{(b.total_amount || 0).toLocaleString()}</p>
                      <span className="text-[9px] text-emerald-400 font-bold mt-1 block">Deposit: ₹{b.security_deposit}</span>
                    </div>

                    {/* Status marker */}
                    <div className="md:col-span-1 text-right">
                      <span className={`px-2 py-1 rounded-full font-bold text-[9px] tracking-wider uppercase block text-center border ${sColor}`}>{b.status}</span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* Quotations summary listing underneath */}
          <div className="pt-6 border-t border-white/10">
            <h3 className="font-bold text-white text-sm mb-3 uppercase tracking-wide">Your Quotation Slips</h3>
            {quotations.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed font-medium">No quotation claims filed yet. Feel free to request special rates on high-value items via our wizard on the right.</p>
            ) : (
              <div className="overflow-x-auto w-full border border-white/5 rounded-xl bg-slate-950/20">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-950/40 text-slate-400 uppercase tracking-widest font-black text-[9px] border-b border-white/5">
                      <th className="p-3 font-mono">Slip ID</th>
                      <th className="p-3">Camera</th>
                      <th className="p-3">Rental Dates</th>
                      <th className="p-3">Target Price</th>
                      <th className="p-3 font-bold font-mono">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {quotations.map(q => {
                      const qStColor = 
                        q.status === "Pending" ? "bg-amber-500/15 text-amber-400 border border-amber-500/10" :
                        q.status === "Approved" || q.status === "Sent" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/10" :
                        "bg-white/5 text-slate-400 border border-white/5";

                      return (
                        <tr key={q.id} className="hover:bg-white/2 transition-colors">
                          <td className="p-3 font-bold text-slate-200 font-mono">{q.quote_no}</td>
                          <td className="p-3 font-semibold text-slate-100">{q.camera?.name || "Premium Rig"}</td>
                          <td className="p-3 text-slate-400 font-medium">({q.pickup_date} to {q.return_date})</td>
                          <td className="p-3 font-black text-blue-400">₹{q.custom_price || "Standard Rate"}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full font-black text-[9px] tracking-wider uppercase border ${qStColor}`}>{q.status}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT PANEL: REQUEST CUSTOM QUOTATION WIZARD CARD */}
        <div className="lg:col-span-4 bg-slate-900/40 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-lg space-y-4">
          <div>
            <h2 className="font-bold text-white text-sm border-b border-white/5 pb-2 flex items-center gap-2 uppercase tracking-wide">
              <FileClock className="h-4.5 w-4.5 text-blue-400" />
              Request Custom Quote
            </h2>
            <p className="text-slate-500 text-[10px] leading-normal mt-1 leading-relaxed">Planning a long filmmaking sequence or dynamic wedding schedule? Claim special pricing packages below.</p>
          </div>

          <form onSubmit={handleRequestQuote} className="space-y-4">
            
            {/* Equipment Selector */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase block font-mono">Select Gear Set</label>
              <select
                value={selectedCameraId}
                onChange={e => setSelectedCameraId(Number(e.target.value))}
                className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-blue-500 font-semibold cursor-pointer"
              >
                {cameras.map(c => (
                  <option key={c.id} value={c.id} className="bg-slate-950 text-white">{c.name} ({c.brand})</option>
                ))}
              </select>
            </div>

            {/* Date spans */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase block font-mono">Start Date</label>
                <input 
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-blue-500 font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase block font-mono">End Date</label>
                <input 
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-blue-500 font-semibold"
                />
              </div>
            </div>

            {/* Specialized Bid Pricing */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase block font-mono">Target Budget Price (₹)</label>
              <input
                type="number"
                value={customPrice}
                onChange={e => setCustomPrice(Number(e.target.value))}
                required
                placeholder="e.g. 5000"
                className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 font-mono font-semibold"
              />
              <span className="text-[10px] text-slate-500 block font-medium leading-normal mt-1 leading-tight">Specify your target rate for the total duration. Subject to validation.</span>
            </div>

            <button
              type="submit"
              disabled={submittingQuote}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-850 text-white font-bold py-2.5 rounded-full text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/20 transition-all font-mono"
            >
              <Send className="h-4 w-4" /> 
              {submittingQuote ? "Filing..." : "File Claim"}
            </button>

          </form>

          {/* Help guidelines */}
          <div className="bg-slate-950/40 border border-white/5 p-3 rounded-xl text-[10px] text-slate-400">
            <span className="font-bold block mb-1 text-slate-350">💡 Corporate Studio Packages</span>
            Planning sequences exceeding 14 days? File a bid with our sales team at support@sddigitals.com for institutional tax write-offs.
          </div>

        </div>

      </div>

      {/* Custom Toast Alert Notification popup */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900/95 backdrop-blur-md border border-white/15 px-4.5 py-3 rounded-2xl flex items-center gap-3 shadow-2xl max-w-sm">
          <span className="h-2.5 w-2.5 rounded-full shrink-0 bg-blue-500 animate-ping" />
          <span className="text-xs font-bold text-slate-200">{toast}</span>
        </div>
      )}

    </div>
  );
}
