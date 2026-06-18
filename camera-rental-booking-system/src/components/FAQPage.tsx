import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { HelpCircle, ChevronDown, Search, Camera, Shield, Coins, MessageSquare, Clock, BookOpen } from "lucide-react";

interface FAQItem {
  id: string;
  q: string;
  a: string;
  category: "Process" | "Pricing & Deposit" | "Booking" | "Safety & Coverage" | "Gear Advice";
}

const FAQ_QUESTIONS: FAQItem[] = [
  {
    id: "faq-1",
    q: "How does the camera rental process work at SD Digitals?",
    a: "Browse our active inventory from the Catalog, select your dates, specify pickup location, and book! Once our administrator confirms your reservation, collect your gear on your start date. When returning, our technicians perform a rapid serial verify check and trigger your deposit release.",
    category: "Process"
  },
  {
    id: "faq-2",
    q: "Is the Security Deposit mandatory? When and how do I get it back?",
    a: "Yes, a secure refundable security deposit is mandatory per equipment (e.g. ₹10,000 for Canon EOS R5) to safeguard against unexpected hardware issues. The deposit is automatically credited back to your source account within 3-5 business days after returning the clean gear.",
    category: "Pricing & Deposit"
  },
  {
    id: "faq-3",
    q: "What is the cancellation policy for bookings?",
    a: "We offer absolute flexibility. You can cancel your camera reservation online or via our hotline up to 24 hours prior to your scheduled pickup time to receive a 100% full refund on both your rental charge and security deposit.",
    category: "Booking"
  },
  {
    id: "faq-4",
    q: "What happens if I accidentally scratch or damage the gear during my shoot?",
    a: "On return, our inspection team rates equipment condition (Excellent, Good, Scratched, Damaged). Minor cosmetic wear and tear carry absolutely zero penalties. In the rare event of major damage, functional repair costs are analyzed transparently and deducted from your security deposit.",
    category: "Safety & Coverage"
  },
  {
    id: "faq-5",
    q: "Which camera setup is recommended for professional wedding journalism?",
    a: "We recommend our hybrid flagship Sony A7 IV. Its high performance 33MP sensor, legendary real-time eye tracking autofocus, and superb low-light response make it the premier choice for major wedding events.",
    category: "Gear Advice"
  },
  {
    id: "faq-6",
    q: "Which gear is best suited for fast wildlife action and sports cinematography?",
    a: "For fast-moving wildlife and sports action, choose the high speed Canon EOS R5 with its 45MP sensor and dual pixel animal eye autofocus. For cinema productions, we recommend our Blackmagic Pocket Cinema Camera 6K Super 35 kit.",
    category: "Gear Advice"
  },
  {
    id: "faq-7",
    q: "Are rental prices inclusive of accessories and cables?",
    a: "Our listed base camera rates include crucial default assets like 1x original battery, a charger, and neckstrap. You may expand your bundle setup with external additions (Calibrated Tripods: ₹150/day, Additional high capacity battery: ₹100/day) at checkout.",
    category: "Pricing & Deposit"
  },
  {
    id: "faq-8",
    q: "Can I extend my camera rental period mid-booking?",
    a: "Yes, extensions are supported if the equipment is not pre-reserved by another customer. Contact our studio support team at least 12 hours before your scheduled return to request an extension.",
    category: "Booking"
  }
];

export default function FAQPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const categories = ["All", "Process", "Pricing & Deposit", "Booking", "Safety & Coverage", "Gear Advice"];

  const filteredFAQs = FAQ_QUESTIONS.filter((faq) => {
    const matchesSearch =
      faq.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Process":
        return <BookOpen className="h-4 w-4" />;
      case "Pricing & Deposit":
        return <Coins className="h-4 w-4" />;
      case "Booking":
        return <Clock className="h-4 w-4" />;
      case "Safety & Coverage":
        return <Shield className="h-4 w-4" />;
      case "Gear Advice":
        return <Camera className="h-4 w-4" />;
      default:
        return <HelpCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="py-12 px-4 max-w-4xl mx-auto space-y-8 animate-in fade-in" id="faq-page-container">
      {/* Page Title Header */}
      <div className="text-center space-y-2 border-b border-white/5 pb-6">
        <span className="text-xs font-black text-blue-400 tracking-widest uppercase">Self Service Help Center</span>
        <h2 className="text-3xl font-black text-white tracking-tight">Frequently Asked Questions</h2>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Everything you need to know about deposits, equipment inspect checks, and dynamic cinema setups.
        </p>
      </div>

      {/* Search and Category Filter Panels */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
          <input
            type="text"
            id="faq-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions, policies, or camera selections..."
            className="w-full bg-slate-900/60 border border-white/10 rounded-2xl pl-12 pr-4 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
          />
        </div>

        {/* Categories Tab Bar */}
        <div className="flex flex-wrap gap-2 pt-2" id="faq-categories-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 font-bold transition-all border cursor-pointer ${
                selectedCategory === cat
                  ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/10"
                  : "bg-slate-900/40 border-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {cat !== "All" && getCategoryIcon(cat)}
              <span>{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Questions Accordion List */}
      <div className="space-y-4" id="faq-questions-list">
        {filteredFAQs.length === 0 ? (
          <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-10 text-center text-slate-400 max-w-sm mx-auto backdrop-blur-lg">
            <HelpCircle className="h-10 w-10 text-slate-500 mx-auto mb-2" />
            <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider">No answers found</h3>
            <p className="text-xs text-slate-500 mt-1">Try refining your search keyword or selecting another helper category tab.</p>
          </div>
        ) : (
          filteredFAQs.map((faq) => {
            const isExpanded = !!expandedIds[faq.id];
            return (
              <div
                key={faq.id}
                className="bg-slate-900/40 border border-white/10 hover:border-white/20 rounded-2xl overflow-hidden shadow-lg transition-all backdrop-blur-md"
              >
                <button
                  onClick={() => toggleExpand(faq.id)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 cursor-pointer focus:outline-none select-none"
                  aria-expanded={isExpanded}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-blue-400 shrink-0">
                      {getCategoryIcon(faq.category)}
                    </span>
                    <span className="font-bold text-slate-100 text-sm leading-snug">{faq.q}</span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-300 ${
                      isExpanded ? "rotate-180 text-blue-400" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-5 pb-5 pt-1 text-xs text-slate-300 leading-relaxed border-t border-white/5 font-medium">
                        <p>{faq.a}</p>
                        <div className="mt-3 flex items-center gap-1.5">
                          <span className="text-[9px] uppercase tracking-wider font-extrabold bg-blue-500/10 text-blue-300 border border-blue-500/20 px-2 py-0.5 rounded font-mono">
                            {faq.category}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* Assistant Prompt Referral Sheet */}
      <div className="bg-slate-900/20 border border-white/10 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-sm">
        <div className="space-y-1">
          <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-blue-400 animate-pulse" />
            Still seeking custom details?
          </h4>
          <p className="text-xs text-slate-400 leading-normal">
            Click the SD Digitals AI Smart Assistant floating button in the bottom corner to ask our custom Gemini models instantly!
          </p>
        </div>
        <div className="text-xs text-slate-450 font-mono font-bold uppercase tracking-wider select-none shrink-0 bg-blue-950/40 text-blue-400 border border-blue-900/30 px-3 py-1.5 rounded-xl">
          Powered by Gemini 3.5
        </div>
      </div>
    </div>
  );
}
