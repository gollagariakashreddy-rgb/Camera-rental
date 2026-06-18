import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import HomeHero from "./components/HomeHero";
import CameraCatalog from "./components/CameraCatalog";
import BookingWizard from "./components/BookingWizard";
import FAQAssistant from "./components/FAQAssistant";
import AdminDashboard from "./components/AdminDashboard";
import AdminBookings from "./components/AdminBookings";
import AdminCameras from "./components/AdminCameras";
import CustomerDashboard from "./components/CustomerDashboard";
import CustomersList from "./components/CustomersList";
import AuthPage from "./components/AuthPage";
import FAQPage from "./components/FAQPage";
import { Camera, Booking, Quotation, ActivityLog, AppNotification } from "./types";
import { api } from "./api";
import { ShieldCheck, Mail, Phone, MapPin, Film, Sparkles, Server, Check } from "lucide-react";

export default function App() {
  // Authentication & View Management States
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentView, setCurrentView] = useState("login");
  
  // Data State Arrays
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [damageReports, setDamageReports] = useState<any[]>([]);

  // Selected state for Wizard checkout
  const [wizardCamera, setWizardCamera] = useState<Camera | null>(null);
  const [focusedBookingId, setFocusedBookingId] = useState<number | null>(null);

  // Chatbot highlights a specific camera from prompt recommendation
  const [chatbotHighlightId, setChatbotHighlightId] = useState<number | undefined>(undefined);

  // Toast notifications alert
  const [toastMessage, setToastMessage] = useState("");

  // Contact Us Form States
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");

  useEffect(() => {
    if (user) {
      setContactName(user.name || "");
      setContactEmail(user.email || "");
    }
  }, [user]);

  const handleSendMessage = () => {
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      showToast("Please fill in your name, email, and message before submitting.");
      return;
    }
    showToast("Your message was forwarded to our senior technicians! We typically respond within 2 hours.");
    setContactMessage("");
  };

  useEffect(() => {
    loadInitData();
  }, []);

  // Enforce customer vs admin view boundary protection
  useEffect(() => {
    if (user && user.role !== "admin") {
      if (isAdmin) {
        setIsAdmin(false);
      }
      const adminViews = ["admin-dashboard", "admin-bookings", "admin-cameras", "admin-customers", "admin-damages", "activity-logs"];
      if (adminViews.includes(currentView)) {
        setCurrentView("home");
      }
    }
  }, [user, currentView, isAdmin]);

  const loadInitData = async () => {
    try {
      const cams = await api.getCameras();
      setCameras(cams);
      
      const logs = await api.getActivityLogs();
      setActivityLogs(logs);

      const notifs = await api.getNotifications();
      setNotifications(notifs);

      const dmgs = await api.getDamageReports();
      setDamageReports(dmgs);
    } catch (e) {
      console.error("Failed setting up starting parameters", e);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 4500);
  };

  const handleAuthSuccess = (loggedUser: any) => {
    setUser(loggedUser);
    const hasAdminCred = loggedUser.role === "admin";
    setIsAdmin(hasAdminCred);
    setCurrentView(hasAdminCred ? "admin-dashboard" : "home");
    showToast(`Welcome back, ${loggedUser.name}! Secure rental session established.`);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setIsAdmin(false);
    setCurrentView("login");
    showToast("Logged out safely from SD Digitals servers.");
  };

  const handleBookingTrigger = (camera: Camera) => {
    if (!user) {
      setCurrentView("login");
      showToast("Access key required. Sign in or register to initiate reserve checkout.");
      return;
    }
    setWizardCamera(camera);
    setCurrentView("booking-wizard");
  };

  const handleWizardSuccess = async () => {
    setWizardCamera(null);
    setCurrentView("customer-dashboard");
    showToast("Checkout finalized! Deposit verified. Issue pending approval state.");
    loadInitData();
  };

  const handleSelectCameraFromChat = (id: number) => {
    const cam = cameras.find(c => c.id === id);
    if (cam) {
      setChatbotHighlightId(id);
      setCurrentView("home");
      setTimeout(() => {
        const el = document.getElementById("cameras-view");
        el?.scrollIntoView({ behavior: "smooth" });
      }, 250);
    }
  };

  if (!user) {
    return (
      <div className="relative">
        {toastMessage && (
          <div className="fixed top-24 right-6 bg-slate-900/80 backdrop-blur-lg border border-white/10 text-white text-xs font-semibold rounded-2xl px-5 py-4 shadow-2xl z-50 flex items-center gap-2 max-w-sm animate-in fade-in slide-in-from-top-4">
            <Sparkles className="h-4.5 w-4.5 text-blue-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
        <AuthPage 
          mode={currentView === "register" ? "register" : "login"} 
          onSuccess={handleAuthSuccess} 
          onNavigateMode={(m) => setCurrentView(m || "login")} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between relative overflow-x-hidden">
      
      {/* Mesh Gradient Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-24 right-6 bg-slate-900/80 backdrop-blur-lg border border-white/10 text-white text-xs font-semibold rounded-2xl px-5 py-4 shadow-2xl z-50 flex items-center gap-2 max-w-sm animate-in fade-in slide-in-from-top-4">
          <Sparkles className="h-4.5 w-4.5 text-blue-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Header Navigation bar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        user={user}
        onLogout={handleLogout}
        cartCount={wizardCamera ? 1 : 0}
      />

      {/* Routing Frame Render block */}
      <main className="flex-1 relative z-10">

        {/* CUSTOMER HOME LANDING VIEW */}
        {currentView === "home" && (
          <div className="animate-in fade-in duration-300">
            <HomeHero onBrowse={() => {
              const el = document.getElementById("cameras-view");
              el?.scrollIntoView({ behavior: "smooth" });
            }} />
            <CameraCatalog 
              onBookNow={handleBookingTrigger} 
              highlightCameraId={chatbotHighlightId} 
            />
          </div>
        )}

        {/* CUSTOMER DIRECT FLEET CATALOG VIEW */}
        {currentView === "cameras" && (
          <div className="animate-in fade-in duration-200">
            <CameraCatalog 
              onBookNow={handleBookingTrigger} 
              highlightCameraId={chatbotHighlightId} 
            />
          </div>
        )}

        {/* CUSTOMER WORKFLOW PROCESS STEPPER VIEW */}
        {currentView === "how-it-works" && (
          <div className="py-12 px-4 max-w-7xl mx-auto space-y-8 animate-in fade-in">
            <div className="text-center space-y-2 border-b border-white/5 pb-6">
              <span className="text-xs font-black text-blue-400 tracking-widest uppercase">Simplifying Cinematography</span>
              <h2 className="text-3xl font-black text-white tracking-tight">How Rental Works at SD Digitals</h2>
              <p className="text-slate-400 text-sm max-w-md mx-auto">4 easy steps to secure premium gear with refundable security deposit guarantees.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4">
              {[
                { step: "01", title: "Select Dynamic Setup", desc: "Browse high end camera bodies, lenses & support tools. Choose flexible checkout dates." },
                { step: "02", title: "Reconcile Deposit", desc: "Pay upfront daily rental rates + the mandatory refundable security deposit using UPI or card." },
                { step: "03", title: "Collect & Record", desc: "Collect calibrated sanitized gear packages at our Mumbai studio or schedule secure delivery." },
                { step: "04", title: "Return Check-In", desc: "Return gear checklist. Our agents verify serial indices & credit deposits back to your source bank." }
              ].map((item, i) => (
                <div key={i} className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 relative overflow-hidden space-y-4">
                  <span className="absolute -right-4 -bottom-4 text-7xl font-black text-white/5 select-none">{item.step}</span>
                  <div className="bg-blue-650 font-bold text-white h-8 w-8 rounded-full flex items-center justify-center text-xs shadow-lg shadow-blue-500/20">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-slate-100 text-base">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed relative z-10">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMER ABOUT INFORMATIONAL VIEW */}
        {currentView === "about-us" && (
          <div className="py-12 px-4 max-w-4xl mx-auto space-y-6 animate-in fade-in">
            <div className="space-y-2">
              <span className="text-xs font-black text-blue-400 block uppercase tracking-wider">Our Legacy</span>
              <h2 className="text-3xl font-black text-white">SD DIGITALS CAMERA RENTAL SERVICES</h2>
              <p className="text-slate-350 text-sm leading-relaxed">
                SD Digitals is Mumbai’s leading destination for premium cinema & photography apparatus. Founded in 2018, we bridge the gap between amateur creators and astronomical production budgets by supplying thoroughly inspected cameras and lenses at fraction rental prices.
              </p>
            </div>
            <div className="bg-slate-905/40 backdrop-blur-lg border border-white/10 rounded-3xl p-6 grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-bold text-blue-400 text-xl block">100% Guaranteed</h4>
                <p className="text-xs text-slate-400 mt-1">Calibrated serial trackers prevents double booking conflicts.</p>
              </div>
              <div>
                <h4 className="font-bold text-blue-400 text-xl block">Refundable Reconciliations</h4>
                <p className="text-xs text-slate-400 mt-1">Deposits are credit retrofitted within 24 hours of checkout inspections.</p>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMER CONTACT DETAILS FORM VIEW */}
        {currentView === "contact-us" && (
          <div className="py-12 px-4 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start animate-in fade-in">
            <div className="md:col-span-5 space-y-5">
              <span className="text-xs font-black text-blue-400 block uppercase tracking-wider">Talk to Us</span>
              <h3 className="text-3xl font-black text-white leading-none">Find SD Digitals Mumbai Studio</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Visit our physical store to inspect lenses, handle full frame sensors, and chat with camera technicians directly.
              </p>

              <div className="space-y-4 pt-4 text-xs">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-blue-500 shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-100">Physical Studio Store Address</span>
                    <p className="text-slate-400 mt-0.5">Plot 45, Sector 18, Kharghar, Near Station, Navi Mumbai, India - 410210</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-blue-500 shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-100">Support Hotline / Phone</span>
                    <p className="text-slate-400 mt-0.5">+91 98765 43210 | +91 22 4591 0021</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-blue-500 shrink-0" />
                  <div>
                    <span className="font-bold block text-slate-100">Email Enquiries</span>
                    <p className="text-slate-400 mt-0.5 font-medium">rentals@sddigitals.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 bg-slate-900/50 backdrop-blur-lg border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h4 className="font-bold text-white border-b border-white/5 pb-2 text-sm uppercase tracking-wide">Write SD Digitals Agents</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Your Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Rahul" 
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Email</label>
                  <input 
                    type="email" 
                    placeholder="rahul@domain.com" 
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500" 
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Direct Message / Equipment request</label>
                <textarea 
                  rows={4} 
                  placeholder="Tell us if you require specialized cinema setup or custom lenses..." 
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500" 
                />
              </div>
              <button 
                type="button" 
                onClick={handleSendMessage}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-full text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/20 transition-all font-mono animate-pulse"
              >
                Send Message
              </button>
            </div>
          </div>
        )}

        {/* CUSTOMER HELP FAQ DETAILED ACCORDION SECTION */}
        {currentView === "faq" && (
          <FAQPage />
        )}

        {/* MOCK AUTH LOGIN / REGISTRATION SHEET VIEWS */}
        {(currentView === "login" || currentView === "register") && (
          <AuthPage 
            mode={currentView} 
            onSuccess={handleAuthSuccess} 
            onNavigateMode={(m) => setCurrentView(m)} 
          />
        )}

        {/* ACTIVE MULTI-STEP BOOKING WIZARD COMPONENT */}
        {currentView === "booking-wizard" && wizardCamera && (
          <BookingWizard
            initialCamera={wizardCamera}
            allCameras={cameras}
            user={user}
            onSuccess={handleWizardSuccess}
            onCancel={() => {
              setWizardCamera(null);
              setCurrentView("home");
            }}
          />
        )}

        {/* CUSTOMER CONTROL CONSOLE DASHBOARD VIEW */}
        {currentView === "customer-dashboard" && (
          <CustomerDashboard 
            user={user} 
            onNavigateToCameras={() => setCurrentView("home")} 
          />
        )}

        {/* ADMIN BACK-OFFICE SYSTEM CONSOLES */}
        {currentView === "admin-dashboard" && (
          <AdminDashboard 
            onNavigate={(view) => setCurrentView(view)} 
            onViewBooking={(bookingId) => {
              setFocusedBookingId(bookingId);
              setCurrentView("admin-bookings");
            }} 
          />
        )}

        {/* ADMIN RESERVATION CHECKS MODULE */}
        {currentView === "admin-bookings" && (
          <AdminBookings 
            selectedBookingId={focusedBookingId} 
            onClearSelectedId={() => setFocusedBookingId(null)} 
          />
        )}

        {/* ADMIN CRUD ACTIVE FLEETS INVENTORIES */}
        {currentView === "admin-cameras" && (
          <AdminCameras />
        )}

        {/* ADMIN VIEW CUSTOMERS REGISTER LISTS */}
        {currentView === "admin-customers" && (
          <CustomersList />
        )}

        {/* ADMIN HISTORICAL ACTOR LOGS */}
        {currentView === "activity-logs" && (
          <div className="p-6 bg-slate-950 min-h-screen">
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="border-b border-white/5 pb-5">
                <h1 className="text-xl font-black text-white tracking-tight">System Audit Logs</h1>
                <p className="text-slate-400 text-xs mt-0.5">Continuous verification of security inputs, booking updates, and return records.</p>
              </div>
              <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl space-y-3.5">
                {activityLogs.map((log) => (
                  <div key={log.id} className="flex gap-3 text-xs border-b border-white/5 pb-3 last:border-b-0 last:pb-0 items-start">
                    <span className="text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/30 font-extrabold px-1.5 py-0.5 rounded tracking-wider uppercase">{log.actor_type}</span>
                    <div className="flex-1">
                      <p className="font-bold text-slate-100 leading-tight">{log.action}</p>
                      <p className="text-[11px] text-slate-400 mt-1 font-semibold">{log.details}</p>
                      <span className="text-[10px] text-slate-500 block mt-1">Timestamp: {(new Date(log.created_at)).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ADMIN DAMAGE INSPECTIONS TRACKER TABLE */}
        {currentView === "admin-damages" && (
          <div className="p-6 bg-slate-950 min-h-screen">
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="border-b border-white/5 pb-5 flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-black text-white tracking-tight">Equipment Repair & Damages Logs</h1>
                  <p className="text-slate-400 text-xs mt-0.5">Trace active scratch inventories, broken sensors, or estimated repair billing quotes.</p>
                </div>
                <span className="text-xs font-mono font-bold bg-blue-950/40 text-blue-400 border border-blue-900/30 px-3 py-1 rounded">Total Reports: {damageReports.length}</span>
              </div>

              {damageReports.length === 0 ? (
                <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-10 text-center text-slate-400 max-w-sm mx-auto backdrop-blur-lg">
                  <Check className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
                  <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">All Clear!</h3>
                  <p className="text-xs text-slate-400">No damaged equipment report logged inside Mumbai fleets storage.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {damageReports.map((dmg) => (
                    <div key={dmg.id} className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-xl space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/30 font-black px-2 py-0.5 rounded uppercase tracking-wider">Damaged Entry</span>
                        <span className="text-xs font-mono text-slate-500">#{dmg.id}</span>
                      </div>
                      
                      <div className="flex gap-3 items-center">
                        <img src={dmg.camera?.image_url} className="h-10 w-14 object-contain rounded bg-white/5" />
                        <div>
                          <p className="font-bold text-slate-100 text-xs">{dmg.camera?.name}</p>
                          <span className="text-[10px] text-blue-400 font-mono font-bold block">SN: {dmg.camera?.serial_no}</span>
                        </div>
                      </div>

                      <div className="bg-red-500/5 p-2.5 rounded-xl border border-red-500/10 text-xs space-y-1">
                        <span className="font-black text-red-400 block text-[9px] uppercase">Inspection Report</span>
                        <p className="text-slate-300 leading-normal font-semibold font-sans">{dmg.damage_description}</p>
                      </div>

                      <div className="flex justify-between items-center pt-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-500 font-bold block leading-none">Repair Quote</span>
                          <span className="font-black text-blue-400 text-base mt-2 block">₹{(dmg.repair_cost || 0).toLocaleString()}</span>
                        </div>
                        <span className="text-[10px] font-black text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded px-2 py-1 uppercase">{dmg.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Floating dynamic AI Dialog helper */}
      {!isAdmin && <FAQAssistant onSelectCamera={handleSelectCameraFromChat} user={user} />}

      {/* Standard visual negative-space footer */}
      <footer className="bg-slate-950 border-t border-white/10 text-slate-400 text-xs py-8 px-4 sm:px-6 lg:px-8 shrink-0 relative z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white tracking-widest text-[14px]">SD DIGITALS CAMERA RENTAL</span>
            <span className="font-semibold text-blue-400 bg-blue-950/40 border border-blue-900/30 px-2 py-0.5 rounded text-[10px]">VERIFIED IN THE SYSTEM</span>
          </div>
          <p className="text-slate-500 font-medium text-center md:text-right">
            © 2026 SD Digitals. Premium Full Stack System designed by Internship Engineering. All security bonds verified.
          </p>
        </div>
      </footer>

    </div>
  );
}
