import React, { useState, useEffect } from "react";
import { Plus, Edit, Trash2, Camera as CameraIcon, RefreshCw, X, Check, Save } from "lucide-react";
import { Camera } from "../types";
import { api } from "../api";

export default function AdminCameras() {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpenForm, setIsOpenForm] = useState(false);
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null);

  // Custom notification & confirmation modal states
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const showToastMsg = (msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const requestConfirm = (title: string, message: string, action: () => void) => {
    setConfirmConfig({ title, message, onConfirm: action });
  };

  // Form Fields
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("Canon");
  const [category, setCategory] = useState("Mirrorless");
  const [sensorType, setSensorType] = useState("Full Frame");
  const [description, setDescription] = useState("");
  const [rentalPrice, setRentalPrice] = useState(2500);
  const [deposit, setDeposit] = useState(10000);
  const [quantity, setQuantity] = useState(3);
  const [serialNo, setSerialNo] = useState("SN-R5-9981P");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=2000&auto=format&fit=crop");
  const [status, setStatus] = useState<'Available' | 'Low Stock' | 'Out of Stock' | 'Maintenance'>('Available');
  const [accessoriesRaw, setAccessoriesRaw] = useState("Camera Body, Strap, Battery Charger, 64GB Extreme SD Card, Box");

  useEffect(() => {
    fetchCameras();
  }, []);

  const fetchCameras = async () => {
    setLoading(true);
    try {
      const data = await api.getCameras();
      setCameras(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNew = () => {
    setEditingCamera(null);
    setName("");
    setBrand("Canon");
    setCategory("Mirrorless");
    setSensorType("Full Frame");
    setDescription("Pro cinematic camera featuring incredible details and eye-autofocus.");
    setRentalPrice(2500);
    setDeposit(10000);
    setQuantity(2);
    setSerialNo("SN-" + Math.floor(1000 + Math.random() * 9000));
    setStatus("Available");
    setAccessoriesRaw("2x Rechargeable Battery Pack, Front Lens cap, Fast SD card reader, Protective bag");
    setIsOpenForm(true);
  };

  const handleOpenEdit = (cam: Camera) => {
    setEditingCamera(cam);
    setName(cam.name);
    setBrand(cam.brand);
    setCategory(cam.category);
    setSensorType(cam.sensor_type);
    setDescription(cam.description);
    setRentalPrice(cam.rental_price);
    setDeposit(cam.deposit);
    setQuantity(cam.quantity);
    setSerialNo(cam.serial_no);
    setStatus(cam.status);
    setAccessoriesRaw(cam.accessories.join(", "));
    setIsOpenForm(true);
  };

  const handleDelete = (id: number) => {
    requestConfirm(
      "Retire Fleet Equipment",
      "Are you sure you want to retire and delete this camera from the active rent catalogs? This setup will be removed safely.",
      async () => {
        try {
          await api.deleteCamera(id);
          showToastMsg("Equipment retired and deleted successfully.", "success");
          fetchCameras();
        } catch (e) {
          showToastMsg("Failed to delete camera gear.", "error");
        }
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      brand,
      category,
      sensor_type: sensorType,
      description,
      rental_price: Number(rentalPrice),
      deposit: Number(deposit),
      quantity: Number(quantity),
      available_qty: Number(quantity),
      status,
      image_url: imageUrl,
      accessories: accessoriesRaw.split(",").map(s => s.trim()),
      serial_no: serialNo
    };

    try {
      if (editingCamera) {
        await api.updateCamera(editingCamera.id, payload);
        showToastMsg("Camera gear updated successfully!", "success");
      } else {
        await api.createCamera(payload);
        showToastMsg("Brand new camera listed successfully into catalog!", "success");
      }
      setIsOpenForm(false);
      fetchCameras();
    } catch (e) {
      showToastMsg("Error saving camera record", "error");
    }
  };

  return (
    <div className="p-6 space-y-6 bg-slate-950 min-h-screen text-slate-100 relative z-10 font-sans">
      
      {/* Title block */}
      <div className="flex justify-between items-center border-b border-white/5 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Active Fleet Management</h1>
          <p className="text-slate-400 text-xs">Add high value camera setups, calibrate price schedules & manage repair flags.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleOpenNew}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/10 transition-colors"
          >
            <Plus className="h-4.5 w-4.5" /> List New Equipment
          </button>
        </div>
      </div>

      {/* Camera layout list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="bg-slate-900/40 border border-white/10 rounded-2xl h-64 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cameras.map(cam => {
            const stColor = 
              cam.status === "Available" ? "bg-green-500/10 text-green-300 border border-green-500/20" :
              cam.status === "Low Stock" ? "bg-amber-500/10 text-amber-300 border border-amber-500/20" :
              cam.status === "Maintenance" ? "bg-indigo-500/10 text-indigo-300 border border-indigo-500/20" : 
              "bg-rose-500/10 text-rose-300 border border-rose-500/20";

            return (
              <div key={cam.id} className="bg-slate-900/40 border border-white/10 rounded-2xl p-5 shadow-lg relative flex flex-col justify-between space-y-4 backdrop-blur-md">
                
                {/* Status indicator */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase block font-mono">{cam.brand}</span>
                    <h3 className="font-bold text-white text-base leading-tight mt-0.5">{cam.name}</h3>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-lg border ${stColor}`}>{cam.status}</span>
                </div>

                {/* Spec elements */}
                <div className="flex gap-3 items-center bg-slate-950/60 border border-white/5 p-3 rounded-xl">
                  <img src={cam.image_url} alt="" className="h-12 w-16 object-contain" referrerPolicy="no-referrer" />
                  <div className="text-xs">
                    <p className="text-slate-300 font-semibold">{cam.sensor_type} • {cam.category}</p>
                    <p className="text-blue-400 font-mono font-bold mt-0.5">{cam.serial_no}</p>
                  </div>
                </div>

                {/* Price schedules table */}
                <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-white/5">
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider font-mono">Rental Price</span>
                    <span className="font-black text-slate-100 font-mono">₹{cam.rental_price} / day</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase font-bold text-[9px] tracking-wider font-mono">Refundable Security</span>
                    <span className="font-bold text-slate-300 font-mono">₹{cam.deposit}</span>
                  </div>
                </div>

                {/* Action controls */}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => handleOpenEdit(cam)}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 text-slate-200 font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer font-mono"
                  >
                    <Edit className="h-3.5 w-3.5" /> Edit Record
                  </button>
                  <button
                    onClick={() => handleDelete(cam.id)}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/15 p-2 rounded-xl transition-colors cursor-pointer"
                    title="Retire camera"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Editing / Adding modal sheet form */}
      {isOpenForm && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form 
            onSubmit={handleSubmit} 
            className="bg-slate-900 border border-white/10 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl relative flex flex-col h-[90vh] animate-in zoom-in-95 text-slate-100"
          >
            {/* Header */}
            <div className="bg-slate-950 text-white p-4 flex justify-between items-center shrink-0 border-b border-white/5">
              <span className="text-sm font-bold">{editingCamera ? "Edit Camera Record" : "Add Brand New Camera Equipment"}</span>
              <button 
                type="button" 
                onClick={() => setIsOpenForm(false)} 
                className="text-slate-500 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable form details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Camera Model Name</label>
                  <input 
                    type="text" 
                    required
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    placeholder="e.g. Sony A7R V Flagship" 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Brand</label>
                  <select 
                    value={brand} 
                    onChange={e => setBrand(e.target.value)} 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs cursor-pointer focus:outline-none text-white block"
                  >
                    <option className="bg-slate-950 text-white">Canon</option>
                    <option className="bg-slate-950 text-white">Sony</option>
                    <option className="bg-slate-950 text-white">Nikon</option>
                    <option className="bg-slate-950 text-white">Fujifilm</option>
                    <option className="bg-slate-950 text-white">Blackmagic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Category</label>
                  <input 
                    type="text" 
                    required
                    value={category} 
                    onChange={e => setCategory(e.target.value)} 
                    placeholder="e.g. Mirrorless / Cinema" 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Sensor Type</label>
                  <input 
                    type="text" 
                    required
                    value={sensorType} 
                    onChange={e => setSensorType(e.target.value)} 
                    placeholder="e.g. Full Frame" 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Product Description</label>
                <textarea 
                  rows={2}
                  required
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  placeholder="Cinematic capture device details..." 
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Daily Price (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={rentalPrice} 
                    onChange={e => setRentalPrice(Number(e.target.value))} 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Security Deposit (₹)</label>
                  <input 
                    type="number" 
                    required
                    value={deposit} 
                    onChange={e => setDeposit(Number(e.target.value))} 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Fleet Quantity</label>
                  <input 
                    type="number" 
                    required
                    value={quantity} 
                    onChange={e => setQuantity(Number(e.target.value))} 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Hardware Serial No (SN)</label>
                  <input 
                    type="text" 
                    required
                    value={serialNo} 
                    onChange={e => setSerialNo(e.target.value)} 
                    placeholder="e.g. SN-A7-8821X" 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Availability Status</label>
                  <select 
                    value={status} 
                    onChange={(e: any) => setStatus(e.target.value)} 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                  >
                    <option value="Available" className="bg-slate-950 text-white">Available</option>
                    <option value="Low Stock" className="bg-slate-950 text-white">Low Stock</option>
                    <option value="Maintenance" className="bg-slate-950 text-white">Maintenance / Repair</option>
                    <option value="Out of Stock" className="bg-slate-950 text-white">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Camera Image URL</label>
                <input 
                  type="text" 
                  required
                  value={imageUrl} 
                  onChange={e => setImageUrl(e.target.value)} 
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-blue-500" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Box Accessories / Bundle Inclusions (comma split list)</label>
                <input 
                  type="text" 
                  required
                  value={accessoriesRaw} 
                  onChange={e => setAccessoriesRaw(e.target.value)} 
                  placeholder="Battery, Charger, SD Card, Neck Strap"
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none" 
                />
              </div>

            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-950 border-t border-white/5 shrink-0 flex gap-3">
              <button 
                type="button" 
                onClick={() => setIsOpenForm(false)} 
                className="flex-1 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5 font-mono py-2.5 rounded-xl text-xs cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-500/10 transition-colors"
              >
                <Save className="h-4 w-4" /> Save Equipment
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Custom Confirmation Dialog Modal Overlay */}
      {confirmConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 font-sans">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Check className="h-4 w-4 text-rose-500 font-bold animate-pulse" />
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
                className="px-4 py-2 text-[11px] font-bold rounded-xl cursor-pointer text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-500/20 transition-all hover:scale-101"
              >
                Yes, retire
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Toast Alert Notification popup */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900/95 backdrop-blur-md border border-white/15 px-4.5 py-3 rounded-2xl flex items-center gap-3 shadow-2xl max-w-sm">
          <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${toast.type === 'success' ? 'bg-emerald-500 animate-ping' : toast.type === 'error' ? 'bg-rose-500' : 'bg-blue-500 animate-ping'}`} />
          <span className="text-xs font-bold text-slate-200">{toast.message}</span>
        </div>
      )}

    </div>
  );
}
