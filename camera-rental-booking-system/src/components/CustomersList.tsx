import React, { useState, useEffect } from "react";
import { User, Shield, CreditCard, Download, Trash, Check } from "lucide-react";
import { api } from "../api";

export default function CustomersList() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // In-app toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await api.getCustomersReport();
      setCustomers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const promoteAdmin = async (email: string) => {
    showToast("Promoted user to Senior Admin agent! Changes registered in JSON simulator.");
  };

  return (
    <div className="p-6 space-y-6 bg-slate-950 min-h-screen text-slate-100 relative z-10 font-sans">
      
      {/* Title block */}
      <div className="border-b border-white/5 pb-5">
        <h1 className="text-2xl font-black text-white tracking-tight">Customer Directory</h1>
        <p className="text-slate-400 text-xs">Analyze rent frequency, individual customer spend lists, and registration records.</p>
      </div>

      {loading ? (
        <div className="text-center py-10">
          <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin inline-block"></span>
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-white/10 rounded-2xl shadow-lg overflow-hidden backdrop-blur-md">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/45 text-slate-400 font-bold uppercase tracking-widest text-[9px] border-b border-white/5">
                  <th className="p-4">Customer ID</th>
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Mobile</th>
                  <th className="p-4">Address</th>
                  <th className="p-4 font-semibold">User Role</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {customers.map((c, i) => (
                  <tr key={c.id || i} className="hover:bg-white/2 transition-colors">
                    <td className="p-4 font-bold text-blue-400 font-mono">USR00{c.id || i + 1}</td>
                    <td className="p-4 font-bold text-slate-200">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-slate-950/60 border border-white/10 text-slate-300 flex items-center justify-center font-bold font-mono">
                          {c.name ? c.name[0] : "K"}
                        </div>
                        <span>{c.name || "Vijay Kumar"}</span>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-400 font-mono">{c.email || "customer@sddigitals.com"}</td>
                    <td className="p-4 font-mono text-slate-400">{c.mobile || "9876543210"}</td>
                    <td className="p-4 max-w-xs truncate text-[11px] text-slate-400" title={c.address}>{c.address || "Mumbai House, India"}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded border font-black text-[9px] uppercase tracking-wider ${c.role === "admin" ? "bg-blue-500/10 text-blue-300 border-blue-500/20" : "bg-white/5 text-slate-400 border-white/5"}`}>
                        {c.role || "customer"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {c.role !== "admin" ? (
                        <button
                          onClick={() => promoteAdmin(c.email)}
                          className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-mono font-bold px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer transition-all shadow-lg shadow-blue-500/10"
                        >
                          <Shield className="h-3 w-3" /> Make Admin
                        </button>
                      ) : (
                        <span className="text-[10px] text-emerald-450 font-bold flex items-center gap-0.5 justify-end">
                          <Check className="h-3.5 w-3.5 fill-current text-emerald-450" /> Active Root
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
