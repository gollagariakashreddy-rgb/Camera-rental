import React, { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck, Camera as CameraIcon, Check, CreditCard, Sparkles, CheckCircle2, Ticket } from "lucide-react";
import { Camera, User } from "../types";
import { api } from "../api";

interface BookingWizardProps {
  initialCamera: Camera;
  allCameras: Camera[];
  user: User | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function BookingWizard({ initialCamera, allCameras, user, onSuccess, onCancel }: BookingWizardProps) {
  // Stepper state
  const [step, setStep] = useState<number>(1);
  const [selectedCamera, setSelectedCamera] = useState<Camera>(initialCamera);
  
  // Dates
  const [startDate, setStartDate] = useState<string>("2026-06-18");
  const [endDate, setEndDate] = useState<string>("2026-06-21");
  const [totalDays, setTotalDays] = useState<number>(3);

  // Logistics
  const [pickupLocation, setPickupLocation] = useState("SD Digitals - Mumbai Store");
  const [returnLocation, setReturnLocation] = useState("SD Digitals - Mumbai Store");

  // Options
  const [needTripod, setNeedTripod] = useState<boolean>(true);
  const [needBattery, setNeedBattery] = useState<boolean>(true);

  // Step 2 Customer profile (default to logged-in user, but customizable)
  const [custName, setCustName] = useState(user?.name || "Vijay Kumar");
  const [custEmail, setCustEmail] = useState(user?.email || "customer@sddigitals.com");
  const [custMobile, setCustMobile] = useState(user?.mobile || "9876543210");

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };
  const [custAddress, setCustAddress] = useState(user?.address || "Plot 45, Sector 18, Kharghar, Mumbai, Maharashtra - 410210");

  // Step 4 Payment method
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [billingCompleted, setBillingCompleted] = useState(false);
  const [createdBookingNo, setCreatedBookingNo] = useState("");

  // Recalculate days when dates change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = end.getTime() - start.getTime();
      const calculatedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setTotalDays(calculatedDays > 0 ? calculatedDays : 1);
    }
  }, [startDate, endDate]);

  // Pricing calculations matching Image 2 exactly
  const rentalBase = selectedCamera.rental_price * totalDays;
  const tripodCost = needTripod ? 150 * totalDays : 0;
  const batteryCost = needBattery ? 100 * totalDays : 0;
  const addonTotal = tripodCost + batteryCost;
  
  const subtotal = rentalBase + addonTotal;
  const gst = Math.round(subtotal * 0.18); // 18% GST standard
  const deposit = selectedCamera.deposit;
  const grandTotal = subtotal + gst + deposit;

  const handleNextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleFinalSubmission();
    }
  };

  const handleFinalSubmission = async () => {
    try {
      const resp = await api.createBooking({
        user_id: user?.id || 1, // Default user
        camera_id: selectedCamera.id,
        pickup_date: startDate,
        return_date: endDate,
        pickup_location: pickupLocation,
        return_location: returnLocation,
        need_tripod: needTripod,
        need_battery: needBattery
      });
      setCreatedBookingNo(resp.booking_no);
      setBillingCompleted(true);
    } catch (err) {
      showToast("Error submitting your booking request, please try again.");
    }
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const camId = parseInt(e.target.value);
    const cam = allCameras.find(c => c.id === camId);
    if (cam) setSelectedCamera(cam);
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6 relative z-10">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-white/10 pb-5">
        <div>
          <button 
            onClick={onCancel}
            className="flex items-center gap-1.5 text-xs text-blue-400 font-bold uppercase tracking-wider hover:text-blue-300 cursor-pointer transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Cameras
          </button>
          <h2 className="text-2xl font-black text-white mt-2">Book Your Camera</h2>
          <p className="text-slate-400 text-xs">Fill in the details below to book your preferred camera.</p>
        </div>
        <div className="bg-blue-500/15 text-blue-400 px-3 py-1.5 rounded-lg border border-blue-500/20 text-[10px] font-bold tracking-wider uppercase">
          SD Digitals Cart Verification
        </div>
      </div>

      {/* Modern High Quality Stepper Block */}
      <div className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 max-w-2xl mx-auto flex justify-between items-center relative overflow-hidden backdrop-blur-md">
        {[
          { label: "Booking Details", val: 1 },
          { label: "Personal Details", val: 2 },
          { label: "Review & Confirm", val: 3 },
          { label: "Payment", val: 4 }
        ].map((item, idx) => {
          const isActive = step >= item.val;
          const isCurrent = step === item.val;
          return (
            <div key={idx} className="flex flex-col items-center flex-1 relative z-10">
              <div className="flex items-center w-full">
                {/* Horizontal line divider */}
                {idx > 0 && (
                  <div className={`h-[3px] absolute left-0 right-[50%] -translate-x-[50%] z-[-1] top-4.5 ${step >= item.val ? "bg-blue-600" : "bg-white/5"}`} />
                )}
                
                {/* Step Circle */}
                <div 
                  className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs select-none transition-all ${
                    isCurrent ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30 scale-105 border border-blue-500/30" :
                    isActive ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-white/5 text-slate-500 border border-white/5"
                  }`}
                >
                  {isActive && idx < step - 1 ? <Check className="h-4 w-4" /> : item.val}
                </div>
              </div>
              <span className={`text-[10px] sm:text-xs font-bold mt-2 text-center ${isCurrent ? "text-blue-400" : "text-slate-500"}`}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Multi-step Grid Layout */}
      {!billingCompleted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT: STEP ACTION CARDS */}
          <div className="lg:col-span-8 bg-slate-900/40 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-lg space-y-6">
 
            {/* STEP 1: BOOKING DETAILS MODULE */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="font-bold text-white text-base flex items-center gap-2 uppercase tracking-wide">
                    <CameraIcon className="h-5 w-5 text-blue-400" />
                    1. Booking Details
                  </h3>
                </div>

                {/* 1. Select Camera Dropdown */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide font-mono">Select Camera</label>
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-950/40 border border-white/5 rounded-xl p-3">
                    <img src={selectedCamera.image_url} alt={selectedCamera.name} className="h-14 w-20 object-contain p-1 bg-slate-950 border border-white/10 rounded-lg shrink-0" referrerPolicy="no-referrer" />
                    <div className="flex-1 w-full">
                      <select
                        onChange={handleCameraChange}
                        value={selectedCamera.id}
                        className="w-full bg-slate-950 border-none outline-none font-bold text-sm text-white outline-none cursor-pointer py-1 rounded"
                      >
                        {allCameras.map(c => (
                          <option key={c.id} value={c.id} className="bg-slate-950 text-white">{c.name} ({c.brand})</option>
                        ))}
                      </select>
                      <span className="text-slate-500 text-[10px] uppercase block font-semibold tracking-wider mt-1">{selectedCamera.brand} • Serial Code: {selectedCamera.serial_no}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Rental Dates */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide font-mono">Rental Dates</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-slate-950/40 border border-white/5 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Start Date</span>
                      <input 
                        type="date" 
                        value={startDate} 
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-transparent font-bold text-sm text-white outline-none w-full cursor-pointer" 
                      />
                    </div>
                    <div className="bg-slate-950/40 border border-white/5 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">End Date</span>
                      <input 
                        type="date" 
                        value={endDate} 
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-transparent font-bold text-sm text-white outline-none w-full cursor-pointer" 
                      />
                    </div>
                    <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl flex flex-col justify-center items-center">
                      <span className="text-[10px] text-blue-400 font-black uppercase tracking-wider block font-mono">Total Days</span>
                      <span className="text-xl font-black text-blue-400">{totalDays} Days</span>
                    </div>
                  </div>
                  {/* Availability banner */}
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-2 text-emerald-300">
                    <svg className="h-5 w-5 text-emerald-400 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    <span className="text-xs font-semibold">Camera is available for the selected dates.</span>
                  </div>
                </div>

                {/* 3. Pickup & Return */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wide font-mono">Pickup & Return Locations</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-slate-950/40 border border-white/5 p-2.5 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Pickup Location</span>
                      <select 
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        className="bg-transparent font-bold text-sm text-white outline-none w-full cursor-pointer"
                      >
                        <option className="bg-slate-950">SD Digitals - Mumbai Store</option>
                        <option className="bg-slate-950">SD Digitals - Pune Store</option>
                      </select>
                    </div>
                    <div className="bg-slate-950/40 border border-white/5 p-2.5 rounded-xl space-y-1">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Return Location</span>
                      <select 
                        value={returnLocation}
                        onChange={(e) => setReturnLocation(e.target.value)}
                        className="bg-transparent font-bold text-sm text-white outline-none w-full cursor-pointer"
                      >
                        <option className="bg-slate-950">SD Digitals - Mumbai Store</option>
                        <option className="bg-slate-950">SD Digitals - Pune Store</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 4. Additional Options */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-300 uppercase tracking-wide block border-b border-white/5 pb-1.5 font-mono">4. Additional Options (Optional)</label>
                  <div className="space-y-2">
                    <label className="flex items-center justify-between p-3.5 bg-slate-950/30 hover:bg-white/5 rounded-xl border border-white/5 cursor-pointer transition-colors">
                      <div className="flex items-center gap-2 text-sm text-slate-200 font-semibold">
                        <input 
                          type="checkbox" 
                          checked={needTripod}
                          onChange={(e) => setNeedTripod(e.target.checked)}
                          className="h-4.5 w-4.5 text-blue-600 focus:ring-blue-500 rounded cursor-pointer accent-blue-600" 
                        />
                        <span>Need Professional Video Tripod</span>
                      </div>
                      <span className="text-xs font-black text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">₹150 / day</span>
                    </label>

                    <label className="flex items-center justify-between p-3.5 bg-slate-950/30 hover:bg-white/5 rounded-xl border border-white/5 cursor-pointer transition-colors">
                      <div className="flex items-center gap-2 text-sm text-slate-200 font-semibold">
                        <input 
                          type="checkbox" 
                          checked={needBattery}
                          onChange={(e) => setNeedBattery(e.target.checked)}
                          className="h-4.5 w-4.5 text-blue-600 focus:ring-blue-500 rounded cursor-pointer accent-blue-600" 
                        />
                        <span>Need Additional High-Capacity Battery Pack</span>
                      </div>
                      <span className="text-xs font-black text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">₹100 / day</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleNextStep}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-full text-xs flex items-center justify-center gap-2.5 shadow-lg shadow-blue-500/20 cursor-pointer transition-all font-mono uppercase tracking-wider"
                >
                  Continue to Personal Details
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* STEP 2: CUSTOMER PERSONAL DETAILS */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="font-bold text-white text-base uppercase tracking-wide">2. Customer Information</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Your Full Name</label>
                    <input 
                      type="text" 
                      value={custName} 
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="e.g. Vijay Kumar" 
                      className="w-full border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white bg-slate-950/70 focus:outline-none focus:border-blue-500 font-semibold" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Contact Mobile</label>
                    <input 
                      type="text" 
                      value={custMobile} 
                      onChange={(e) => setCustMobile(e.target.value)}
                      placeholder="e.g. 9876543210" 
                      className="w-full border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white bg-slate-950/70 focus:outline-none focus:border-blue-500 font-semibold" 
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Email Address (For Invoices)</label>
                  <input 
                    type="email" 
                    value={custEmail} 
                    onChange={(e) => setCustEmail(e.target.value)}
                    placeholder="e.g. vijay@example.com" 
                    className="w-full border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white bg-slate-950/70 focus:outline-none focus:border-blue-500 font-semibold" 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase font-mono">Local Home / Studio Address</label>
                  <textarea 
                    rows={3}
                    value={custAddress} 
                    onChange={(e) => setCustAddress(e.target.value)}
                    placeholder="Provide full shipping or billing physical address..." 
                    className="w-full border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white bg-slate-950/70 focus:outline-none focus:border-blue-500 font-semibold" 
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-300 font-bold py-3.5 rounded-full text-xs transition-all cursor-pointer font-mono"
                  >
                    Back to Setup
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-full text-xs flex items-center justify-center gap-1 cursor-pointer transition-all font-mono uppercase tracking-wider"
                  >
                    Review Invoice Breakdowns <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: REVIEW DETAILS AND INVOICE */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="font-bold text-white text-base uppercase tracking-wide">3. Invoice Verification Preview</h3>
                </div>

                <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-black text-slate-500 uppercase font-mono text-[9px]">Booking Customer</span>
                      <p className="font-bold text-slate-200 text-sm mt-1">{custName}</p>
                      <p className="text-slate-400 mt-1">{custMobile} | {custEmail}</p>
                    </div>
                    <div>
                      <span className="font-black text-slate-500 uppercase font-mono text-[9px]">Logistics Pick/Return</span>
                      <p className="font-bold text-slate-200 text-sm mt-1">{pickupLocation}</p>
                      <p className="text-slate-400 mt-1">Dates: {startDate} to {endDate}</p>
                    </div>
                  </div>
                  
                  <div className="border-t border-white/10 pt-3">
                    <span className="font-black text-xs text-slate-400 uppercase block mb-2 font-mono">Detailed Line Items</span>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between font-medium text-slate-300">
                        <span>{selectedCamera.name} Rental ({totalDays} Days)</span>
                        <span className="font-mono">₹{rentalBase}</span>
                      </div>
                      {needTripod && (
                        <div className="flex justify-between text-slate-450">
                          <span>• Professional Video Tripod Add-on</span>
                          <span className="font-mono">₹{tripodCost}</span>
                        </div>
                      )}
                      {needBattery && (
                        <div className="flex justify-between text-slate-450">
                          <span>• High-Capacity Extra Battery Add-on</span>
                          <span className="font-mono">₹{batteryCost}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-slate-200 border-t border-dashed border-white/10 pt-2 text-xs">
                        <span>Subtotal (Net Amount)</span>
                        <span className="font-mono text-white">₹{subtotal}</span>
                      </div>
                      <div className="flex justify-between text-slate-450">
                        <span>GST Amount (18%)</span>
                        <span className="font-mono">₹{gst}</span>
                      </div>
                      <div className="flex justify-between text-emerald-400 font-bold">
                        <span>Mandatory Refundable Security Deposit</span>
                        <span className="font-mono">₹{deposit}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(2)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-300 font-bold py-3.5 rounded-full text-xs transition-colors cursor-pointer font-mono"
                  >
                    Edit Information
                  </button>
                  <button
                    onClick={handleNextStep}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-full text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all font-mono uppercase tracking-wider"
                  >
                    Proceed to Payment Gateway <ArrowRight className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: MOCK PAYMENT GATEWAY */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="font-bold text-white text-base uppercase tracking-wide">4. Secure Payment Gateway</h3>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase block font-mono">Select Payment Channel</span>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "Card", label: "Credit/Debit Card", icon: CreditCard },
                      { id: "UPI", label: "GooglePay / UPI", icon: Sparkles },
                      { id: "NetBanking", label: "NetBanking Transfer", icon: Ticket }
                    ].map(bank => {
                      const isSel = paymentMethod === bank.id;
                      return (
                        <div
                          key={bank.id}
                          onClick={() => setPaymentMethod(bank.id)}
                          className={`border rounded-xl p-3.5 text-center cursor-pointer transition-all ${isSel ? "border-blue-500 bg-blue-500/10 shadow-lg shadow-blue-500/10" : "border-white/5 hover:bg-white/2 bg-slate-950/20"}`}
                        >
                          <bank.icon className={`h-5 w-5 mx-auto mb-2 ${isSel ? "text-blue-400" : "text-slate-500"}`} />
                          <span className={`text-xs font-bold block ${isSel ? "text-blue-300" : "text-slate-400"}`}>{bank.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-4 flex items-start gap-4">
                  <ShieldCheck className="h-5 w-5 text-blue-450 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-400 leading-relaxed">
                    By clicking checkout, you initiate a mock transactions of <strong className="text-blue-300 font-mono">₹{grandTotal}</strong> which includes the daily rentals as well as the <strong className="text-emerald-400 font-mono">₹{deposit} refundable security deposit</strong>. Deposits are verified automatically and credited back to your source account upon return checking.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-300 font-bold py-3.5 rounded-full text-xs transition-colors cursor-pointer font-mono"
                  >
                    Adjust Invoices
                  </button>
                  <button
                    onClick={handleFinalSubmission}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-full text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/25 cursor-pointer transition-all font-mono uppercase tracking-wider"
                  >
                    Instant Checkout: Pay ₹{grandTotal} <Check className="h-4.5 w-4.5 stroke-[3]" />
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT: LIVE BOOKING SUMMARY PANEL */}
          <div className="lg:col-span-4 bg-slate-900/40 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-lg space-y-5">
            <div>
              <h3 className="font-bold text-white text-sm border-b border-white/5 pb-2 uppercase tracking-wide">Booking Summary</h3>
            </div>

            {/* Thumbnail and status */}
            <div className="flex gap-4 p-3 bg-slate-950/60 border border-white/5 rounded-xl items-center">
              <img src={selectedCamera.image_url} alt={selectedCamera.name} className="h-12 w-16 object-contain" referrerPolicy="no-referrer" />
              <div>
                <h4 className="font-bold text-xs text-white leading-tight">{selectedCamera.name}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-slate-500 capitalize font-bold leading-none">{selectedCamera.brand}</span>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 border border-emerald-500/20 rounded-full font-black uppercase tracking-wider">Available</span>
                </div>
              </div>
            </div>

            {/* Dynamic Calculations */}
            <div className="space-y-3.5 text-xs text-slate-400">
              <div className="flex justify-between items-center">
                <span>₹{selectedCamera.rental_price} x {totalDays} Days</span>
                <span className="font-bold font-mono text-slate-200">₹{rentalBase}</span>
              </div>
              {needTripod && (
                <div className="flex justify-between items-center">
                  <span>Tripod (₹150 x {totalDays} Days)</span>
                  <span className="font-bold font-mono text-slate-200">₹{tripodCost}</span>
                </div>
              )}
              {needBattery && (
                <div className="flex justify-between items-center">
                  <span>Additional Battery (₹100 x {totalDays} Days)</span>
                  <span className="font-bold font-mono text-slate-200">₹{batteryCost}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-dashed border-white/10 pt-3 items-center">
                <span className="font-mono text-[11px] uppercase text-slate-500">Subtotal</span>
                <span className="font-bold font-mono text-white">₹{subtotal}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Security Deposit (Refundable)</span>
                <span className="font-bold font-mono text-emerald-400">₹{deposit}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">GST (18%)</span>
                <span className="font-bold font-mono text-slate-200">₹{gst}</span>
              </div>

              {/* Grand total large payee */}
              <div className="flex justify-between items-end border-t border-white/10 pt-4">
                <div>
                  <span className="block text-slate-300 font-bold text-[10px] uppercase tracking-wider font-mono">Total Payable</span>
                  <span className="text-[9px] text-slate-500 font-semibold leading-none">All inclusive list</span>
                </div>
                <span className="text-2xl font-black text-blue-400 font-mono">₹{grandTotal}</span>
              </div>
            </div>

            {/* Refund notice banner */}
            <div className="bg-blue-500/10 border border-blue-500/15 text-blue-300 text-[11px] p-3 rounded-xl leading-relaxed">
              ℹ️ Security deposit will be refunded within 3-5 business days after return.
            </div>

            {/* Trust pointers */}
            <div className="space-y-2.5 pt-2 border-t border-white/5">
              <div className="flex items-center gap-2 text-xs text-slate-350">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>100% Secure Payment - Encrypted checkout</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-350">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>Flexible Cancellation - Cancel 24 hrs prior</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-350">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>24/7 Tech & Lens expert support</span>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* BILLING CONFIRMED SUCCESS VIEW */
        <div className="max-w-xl mx-auto bg-slate-900/60 border border-white/10 rounded-3xl p-8 text-center space-y-6 shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-300">
          <div className="bg-emerald-500/10 text-emerald-300 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-emerald-500/20">
            <Check className="h-8 w-8 stroke-[3]" />
          </div>
          
          <div className="space-y-2">
            <span className="text-xs font-black text-emerald-400 tracking-widest uppercase block font-mono">Booking Confirmed!</span>
            <h3 className="text-2xl font-black text-white">Your reservation request {createdBookingNo} was successful</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              We have processed your security payment. Your SD Digitals agent will review and approve the pickup voucher shortly.
            </p>
          </div>

          <div className="bg-slate-950/60 border border-white/5 rounded-2xl p-4 text-xs space-y-2 max-w-xs mx-auto">
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">Rented Gear</span>
              <span className="text-slate-100 font-semibold">{selectedCamera.name}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">Total Amount</span>
              <span className="text-blue-400 font-black font-mono">₹{grandTotal} (Paid)</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">Scheduled Pickup</span>
              <span className="text-slate-100 font-semibold">{startDate}</span>
            </div>
          </div>

          <button
            onClick={onSuccess}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-8 rounded-full text-xs transition-all cursor-pointer w-full font-mono uppercase tracking-wider shadow-lg shadow-blue-500/20"
          >
            Go to My Rentals Dashboard
          </button>
        </div>
      )}

      {/* Custom Toast Alert Notification popup */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900/95 backdrop-blur-md border border-white/15 px-4.5 py-3 rounded-2xl flex items-center gap-3 shadow-2xl max-w-sm">
          <span className="h-2.5 w-2.5 rounded-full shrink-0 bg-rose-500 animate-ping" />
          <span className="text-xs font-bold text-slate-200">{toast}</span>
        </div>
      )}

    </div>
  );
}
