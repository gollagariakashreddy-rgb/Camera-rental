import React from "react";
import { Camera as CameraIcon, ShoppingCart, ShieldCheck, User, LogOut } from "lucide-react";

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  user: any;
  onLogout: () => void;
  cartCount: number;
}

export default function Navbar({ currentView, setCurrentView, isAdmin, setIsAdmin, user, onLogout, cartCount }: NavbarProps) {
  return (
    <header className="bg-slate-950/40 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-slate-100 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Logo Brand matching Image 1 */}
          <div 
            onClick={() => {
              if (isAdmin) {
                setCurrentView("admin-dashboard");
              } else {
                setCurrentView("home");
              }
            }} 
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="bg-blue-600 rounded-lg p-2 text-white group-hover:bg-blue-500 shadow-lg shadow-blue-500/20 transition-all">
              <CameraIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-bold tracking-tight text-xl text-white">SD DIGITALS</span>
              </div>
              <span className="text-[10px] text-gray-400 block tracking-widest font-semibold uppercase">Camera Rental System</span>
            </div>
          </div>

          {/* Navigation Links for Customer / Admin */}
          {!isAdmin ? (
            <nav className="hidden md:flex space-x-8 text-sm font-medium">
              <button 
                onClick={() => setCurrentView("home")} 
                className={`relative py-5 transition-colors cursor-pointer ${currentView === "home" ? "text-blue-400 font-bold" : "text-slate-400 hover:text-white"}`}
              >
                Home
                {currentView === "home" && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setCurrentView("cameras")} 
                className={`relative py-5 transition-colors cursor-pointer ${currentView === "cameras" ? "text-blue-400 font-bold" : "text-slate-400 hover:text-white"}`}
              >
                Cameras
                {currentView === "cameras" && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setCurrentView("how-it-works")} 
                className={`relative py-5 transition-colors cursor-pointer ${currentView === "how-it-works" ? "text-blue-400 font-bold" : "text-slate-400 hover:text-white"}`}
              >
                How It Works
                {currentView === "how-it-works" && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setCurrentView("about-us")} 
                className={`relative py-5 transition-colors cursor-pointer ${currentView === "about-us" ? "text-blue-400 font-bold" : "text-slate-400 hover:text-white"}`}
              >
                About Us
                {currentView === "about-us" && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setCurrentView("contact-us")} 
                className={`relative py-5 transition-colors cursor-pointer ${currentView === "contact-us" ? "text-blue-400 font-bold" : "text-slate-400 hover:text-white"}`}
              >
                Contact Us
                {currentView === "contact-us" && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-500 rounded-full" />
                )}
              </button>
              <button 
                onClick={() => setCurrentView("faq")} 
                className={`relative py-5 transition-colors cursor-pointer ${currentView === "faq" ? "text-blue-400 font-bold" : "text-slate-400 hover:text-white"}`}
              >
                FAQ
                {currentView === "faq" && (
                  <span className="absolute bottom-0 left-0 w-full h-[3px] bg-blue-500 rounded-full" />
                )}
              </button>
            </nav>
          ) : (
            <div className="hidden md:flex items-center gap-1.5 text-xs text-blue-400 bg-blue-950/40 backdrop-blur-sm border border-blue-900/30 rounded-full px-3 py-1 font-semibold uppercase tracking-wider">
              <ShieldCheck className="h-4 w-4" /> Agent Console Mode
            </div>
          )}

          {/* Right Area: Cart, Mode Switcher, Login/User state */}
          <div className="flex items-center gap-4">
            
            {/* Quick Iframe Mode Toggle Switcher, visible ONLY to authenticated Admins */}
            {user && user.role === "admin" && (
              <button
                onClick={() => {
                  const toggled = !isAdmin;
                  setIsAdmin(toggled);
                  setCurrentView(toggled ? "admin-dashboard" : "home");
                }}
                className="bg-white/5 hover:bg-white/10 hover:border-white/20 border border-white/10 text-xs text-slate-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition-all font-semibold cursor-pointer backdrop-blur-sm"
                title="Toggle client-side and full agent back-office mode instantly!"
              >
                <ShieldCheck className="h-4 w-4 text-blue-500" />
                <span>{isAdmin ? "To Customer Site" : "To Admin Panel"}</span>
              </button>
            )}

            {/* Cart Icon (Customer Only) */}
            {!isAdmin && (
              <button 
                onClick={() => setCurrentView("customer-dashboard")} 
                className="relative p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-full transition-colors cursor-pointer backdrop-blur-sm border border-transparent hover:border-white/5"
              >
                <ShoppingCart className="h-5.5 w-5.5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold h-4.5 w-4.5 rounded-full flex items-center justify-center border-2 border-slate-950">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Authenticated user name matching image 2 vs guest buttons */}
            {user ? (
              <div className="flex items-center gap-3">
                <div 
                  onClick={() => setCurrentView(isAdmin ? "admin-dashboard" : "customer-dashboard")}
                  className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
                >
                  <div className="bg-blue-600 text-white h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/20">
                    {user.name ? user.name[0] : "K"}
                  </div>
                  <span className="text-sm font-semibold hidden lg:inline max-w-28 truncate">{user.name}</span>
                </div>
                <button 
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setCurrentView("login")} 
                  className="bg-white/5 hover:bg-white/10 text-sm font-semibold border border-white/10 text-slate-200 px-4 py-1.5 rounded-full transition-all cursor-pointer backdrop-blur-sm"
                >
                  Login
                </button>
                <button 
                  onClick={() => setCurrentView("register")} 
                  className="bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white px-4 py-1.5 rounded-full transition-all shadow-lg shadow-blue-500/20 cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
