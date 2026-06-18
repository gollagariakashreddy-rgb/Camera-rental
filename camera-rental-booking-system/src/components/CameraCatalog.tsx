import React, { useState, useEffect } from "react";
import { Search, SlidersHorizontal, Heart, Shield, CheckCircle, Info, CalendarRange, X } from "lucide-react";
import { Camera } from "../types";
import { api } from "../api";

interface CatalogProps {
  onBookNow: (camera: Camera) => void;
  highlightCameraId?: number; // Let the smart chatbot focus/highlight a specific camera
}

export default function CameraCatalog({ onBookNow, highlightCameraId }: CatalogProps) {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("All Brands");
  const [category, setCategory] = useState("All Categories");
  const [priceRange, setPriceRange] = useState("All Prices");
  const [availability, setAvailability] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [wishlist, setWishlist] = useState<number[]>([1, 3]); // Some preset liked cameras
  const [selectedSpecCamera, setSelectedSpecCamera] = useState<Camera | null>(null);

  useEffect(() => {
    fetchData();
  }, [brand, category, sortBy]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await api.getCameras({
        brand: brand === "All Brands" ? "" : brand,
        category: category === "All Categories" ? "" : category,
        sortBy
      });

      // Client-side additional filters for price range and availability
      let filtered = data;
      if (search.trim() !== "") {
        const q = search.toLowerCase();
        filtered = filtered.filter(c => 
          c.name.toLowerCase().includes(q) || 
          c.brand.toLowerCase().includes(q) || 
          c.description.toLowerCase().includes(q)
        );
      }
      
      if (priceRange !== "All Prices") {
        if (priceRange === "under-2000") {
          filtered = filtered.filter(c => c.rental_price < 2000);
        } else if (priceRange === "2000-3000") {
          filtered = filtered.filter(c => c.rental_price >= 2000 && c.rental_price <= 3000);
        } else if (priceRange === "above-3000") {
          filtered = filtered.filter(c => c.rental_price > 3000);
        }
      }

      if (availability !== "All") {
        filtered = filtered.filter(c => c.status === availability);
      }

      setCameras(filtered);
    } catch (e) {
      console.error("Failed fetching cameras", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchClick = () => {
    fetchData();
  };

  const toggleWishlist = (id: number) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(wId => wId !== id) : [...prev, id]
    );
  };

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8" id="cameras-view">
      
      {/* Title section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/10 pb-5">
        <div>
          <h2 className="text-3xl font-bold font-display tracking-tight uppercase sm:text-4xl bg-gradient-to-r from-white via-slate-150 to-slate-400 bg-clip-text text-transparent">Explore Camera Catalog</h2>
          <p className="text-slate-400 text-sm mt-1">High-end sensors, cinema glass, and production tools calibrated to perfection.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-300 font-semibold bg-white/5 px-3.5 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
          <SlidersHorizontal className="h-4 w-4 text-blue-400" />
          <span>Active Fleet: {cameras.length} units online</span>
        </div>
      </div>

      {/* Elegant Filtration Board matching Image 1 */}
      <div className="bg-slate-900/40 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/10 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        
        {/* Search */}
        <div className="md:col-span-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search cameras, lenses, specs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950/70 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:bg-slate-950/90 transition-colors"
          />
        </div>

        {/* Brand Dropdown */}
        <div className="md:col-span-2">
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option className="bg-slate-900 text-white">All Brands</option>
            <option className="bg-slate-900 text-white">Canon</option>
            <option className="bg-slate-900 text-white">Sony</option>
            <option className="bg-slate-900 text-white">Nikon</option>
            <option className="bg-slate-900 text-white">Fujifilm</option>
            <option className="bg-slate-900 text-white">Blackmagic</option>
          </select>
        </div>

        {/* Price Dropdown */}
        <div className="md:col-span-2">
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option value="All Prices" className="bg-slate-900 text-white">Price Range</option>
            <option value="under-2000" className="bg-slate-900 text-white">Under ₹2000</option>
            <option value="2000-3000" className="bg-slate-900 text-white">₹2000 - ₹3000</option>
            <option value="above-3000" className="bg-slate-900 text-white">Above ₹3000</option>
          </select>
        </div>

        {/* Availability Dropdown */}
        <div className="md:col-span-2">
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full bg-slate-950/70 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            <option value="All" className="bg-slate-900 text-white">Availability</option>
            <option value="Available" className="bg-slate-900 text-white">Available</option>
            <option value="Low Stock" className="bg-slate-900 text-white">Low Stock</option>
            <option value="Maintenance" className="bg-slate-900 text-white">Maintenance</option>
          </select>
        </div>

        {/* Search button matching dark buttons */}
        <div className="md:col-span-2">
          <button
            onClick={handleSearchClick}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-full text-sm transition-all cursor-pointer shadow-lg shadow-blue-500/20 font-mono"
          >
            Search
          </button>
        </div>
      </div>

      {/* Sorting pills bar */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-slate-300 uppercase tracking-wider bg-slate-900/30 backdrop-blur-md p-2.5 rounded-xl border border-white/5">
        <span className="text-slate-500 pl-1.5 mr-1.5">Sort by</span>
        {[
          { key: "popular", label: "Most Popular" },
          { key: "price_asc", label: "Price: Low to High" },
          { key: "price_desc", label: "Price: High to Low" }
        ].map(opt => (
          <button
            key={opt.key}
            onClick={() => setSortBy(opt.key)}
            className={`px-3 py-1.5 rounded-lg border text-[10px] transition-all cursor-pointer ${sortBy === opt.key ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20 font-mono" : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Camera Grid list */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="bg-slate-900/40 border border-white/15 backdrop-blur-md rounded-2xl h-80 animate-pulse flex flex-col justify-end p-5 space-y-3">
              <div className="h-4 bg-white/5 rounded w-1/3"></div>
              <div className="h-6 bg-white/5 rounded w-2/3"></div>
              <div className="h-4 bg-white/5 rounded w-1/2"></div>
              <div className="h-10 bg-white/10 rounded-xl w-full"></div>
            </div>
          ))}
        </div>
      ) : cameras.length === 0 ? (
        <div className="bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-2xl p-12 text-center max-w-lg mx-auto">
          <Info className="h-12 w-12 text-slate-500 mx-auto mb-3" />
          <h3 className="font-bold text-slate-200 text-lg">No equipment found</h3>
          <p className="text-sm text-slate-400 mt-1">Try relaxing your search terms or filters to reveal other units in our Mumbai fleet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cameras.map((cam) => {
            const isHighlighted = highlightCameraId === cam.id;
            const isFav = wishlist.includes(cam.id);
            const statusColors = 
              cam.status === "Available" ? "bg-emerald-500/20 text-emerald-400 border border-emerald-550/30" :
              cam.status === "Low Stock" ? "bg-amber-500/20 text-amber-500 border border-amber-550/30" :
              "bg-rose-500/20 text-rose-400 border border-rose-550/30";

            return (
              <div 
                key={cam.id} 
                className={`bg-slate-900/45 backdrop-blur-lg rounded-2xl border overflow-hidden flex flex-col group relative transition-all duration-300 hover:border-white/20 hover:-translate-y-0.5 shadow-2xl ${isHighlighted ? "border-blue-500 ring-2 ring-blue-500/40 shadow-blue-500/20" : "border-white/10"}`}
              >
                {/* Visual Status Badging & Wishlist button */}
                <div className="absolute top-4 left-4 z-10">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg backdrop-blur-md border ${statusColors}`}>
                    {cam.status}
                  </span>
                </div>
                <div className="absolute top-3 right-3 z-10">
                  <button 
                    onClick={() => toggleWishlist(cam.id)}
                    className={`p-1.5 rounded-full shadow-lg bg-slate-950/80 backdrop-blur-md border border-white/10 hover:border-white/25 hover:bg-slate-900 transition-colors cursor-pointer ${isFav ? "text-blue-400" : "text-slate-400"}`}
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                </div>

                {/* Thumbnail */}
                <div className="h-44 overflow-hidden bg-slate-950/80 flex items-center justify-center p-3 relative border-b border-white/5">
                  <img 
                    src={cam.image_url} 
                    alt={cam.name}
                    className="max-h-full max-w-full object-contain transform group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-slate-950/5 group-hover:bg-slate-950/0 transition-all" />
                </div>

                {/* Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      <span>{cam.brand}</span>
                      <span>•</span>
                      <span>{cam.sensor_type}</span>
                    </div>
                    <h3 className="font-bold text-white text-base leading-tight group-hover:text-blue-400 transition-all duration-300">
                      {cam.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 h-8 leading-normal mt-1">{cam.description}</p>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Per Day</span>
                      <span className="text-lg font-black text-blue-450">₹{cam.rental_price}</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider">Refundable Deposit</span>
                      <span className="text-xs font-bold text-slate-350">₹{cam.deposit}</span>
                    </div>
                  </div>

                  {/* Actions matching Design workflow */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedSpecCamera(cam)}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 p-2.5 rounded-xl transition-colors cursor-pointer"
                      title="Inspect full technical specifications & inclusions"
                    >
                      <Info className="h-4.5 w-4.5" />
                    </button>
                    {cam.status === "Out of Stock" || cam.status === "Maintenance" ? (
                      <button 
                        disabled
                        className="flex-1 bg-white/5 border border-white/5 text-slate-500 text-xs font-bold py-2.5 rounded-full cursor-not-allowed uppercase font-mono"
                      >
                        Reserved Fleet
                      </button>
                    ) : (
                      <button
                        onClick={() => onBookNow(cam)}
                        className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-full text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-lg shadow-blue-500/20 font-mono"
                      >
                        <CalendarRange className="h-4 w-4" /> Book Now
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Camera specifications specs drawer dialog */}
      {selectedSpecCamera && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900/90 border border-white/15 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative backdrop-blur-xl animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setSelectedSpecCamera(null)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 bg-white/5 rounded-full cursor-pointer transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Product Thumbnail */}
              <div className="bg-slate-950 p-6 flex flex-col justify-center items-center relative min-h-[250px] border-r border-white/5">
                <img src={selectedSpecCamera.image_url} alt={selectedSpecCamera.name} className="max-h-56 object-contain" referrerPolicy="no-referrer" />
                <span className="absolute bottom-4 left-4 text-xs font-mono text-slate-500">S/N: {selectedSpecCamera.serial_no}</span>
              </div>

              {/* Spec text info */}
              <div className="p-6 space-y-5">
                <div>
                  <span className="text-xs font-black text-blue-400 tracking-wider bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-full">Specs Inclusions</span>
                  <h3 className="text-xl font-bold text-white mt-3 leading-tight">{selectedSpecCamera.name}</h3>
                  <p className="text-xs text-slate-400 font-semibold tracking-wider mt-1 uppercase">{selectedSpecCamera.brand} • {selectedSpecCamera.category}</p>
                </div>

                <div className="space-y-1">
                  <span className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Product Description</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">{selectedSpecCamera.description}</p>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs text-slate-500 font-bold uppercase tracking-wider">Box Inclusions & Accessories</span>
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                    {selectedSpecCamera.accessories.map((acc, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-slate-350 bg-slate-950/50 p-1.5 rounded-lg border border-white/5">
                        <CheckCircle className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                        <span className="truncate">{acc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-550 font-bold uppercase tracking-wider">Daily Rental rate:</span>
                    <p className="text-lg font-black text-blue-400">₹{selectedSpecCamera.rental_price} / day</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedSpecCamera(null);
                      onBookNow(selectedSpecCamera);
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-full text-xs cursor-pointer shadow-lg shadow-blue-500/20 transition-all font-mono"
                  >
                    Booking
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
