import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, Send, X, ArrowRight, Sparkles, HelpCircle, Bot, 
  Trash2, Volume2, VolumeX, RefreshCw, User, Camera as CameraIcon, 
  Check, Play, ArrowLeft, Flame, DollarSign, Award, Zap
} from "lucide-react";
import { api } from "../api";
import { Camera } from "../types";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  recommendedCameraId?: number;
  timestamp: string;
  quizSummary?: {
    category: string;
    budget: string;
    extras: string;
  };
}

export default function FAQAssistant({ 
  onSelectCamera, 
  user 
}: { 
  onSelectCamera: (id: number) => void; 
  user?: any;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-1",
      sender: "bot",
      text: `Hello ${user?.name ? user.name : "there"}! Welcome to the SD Digitals Intelligent Cine Station. 🎬\n\nI am your AI Gear Expert. Choose any guide below, ask about our refundable rental terms, or launch our interactive recommendation engine to match your next project!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [camerasCache, setCamerasCache] = useState<Camera[]>([]);
  const [isMuted, setIsMuted] = useState(true);
  
  // Quiz Wizard States
  const [quizActive, setQuizActive] = useState(false);
  const [quizStep, setQuizStep] = useState(1); // 1: Category, 2: Budget, 3: Extras
  const [quizSelections, setQuizSelections] = useState({
    category: "",
    budget: "",
    extras: ""
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load cameras once to cache them for rendering product cards instantly in the chat
  useEffect(() => {
    api.getCameras().then(data => {
      if (Array.isArray(data)) {
        setCamerasCache(data);
      }
    }).catch(err => console.error("Could not preload cameras for Assistant cache:", err));
  }, []);

  // Sync scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, quizActive, quizStep]);

  // Read message aloud if not muted and voice is supported
  const speakText = (text: string) => {
    if (isMuted) return;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // cancel current speech
      // Strip emojis and Markdown for cleaner pronunciation
      const cleaned = text
        .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF]/g, "")
        .replace(/\*\*|##|---|`|_/g, "");
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSend = async (textToSend: string, explicitCameraId?: number) => {
    if (!textToSend.trim()) return;
    
    const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = { 
      id: `user-${Date.now()}`,
      sender: "user", 
      text: textToSend,
      timestamp: timestampStr
    };
    
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await api.askBot(textToSend);
      
      // Look up if any camera fits based on key terms
      let rId: number | undefined = explicitCameraId;
      if (!rId) {
        const t = textToSend.toLowerCase();
        if (t.includes("wedding") || t.includes("sony a7 iv") || t.includes("a7 iv")) {
          rId = 2; // Sony A7 IV
        } else if (t.includes("wildlife") || t.includes("canon r5") || t.includes("eos r5") || t.includes("sports")) {
          rId = 1; // Canon EOS R5
        } else if (t.includes("youtube") || t.includes("vlog") || t.includes("zv-e10") || t.includes("vlogger")) {
          rId = 5; // Sony ZV-E10
        } else if (t.includes("film") || t.includes("movie") || t.includes("cinema") || t.includes("blackmagic") || t.includes("6k")) {
          rId = 6; // Blackmagic 6K
        } else if (t.includes("nikon z6") || t.includes("z6 ii") || t.includes("photography")) {
          rId = 7; // Nikon Z6 II
        } else if (t.includes("z8") || t.includes("nikon z8")) {
          rId = 3; // Nikon Z8
        } else if (t.includes("fujifilm") || t.includes("t5") || t.includes("fuji")) {
          rId = 4; // Fujifilm X-T5
        }
      }

      const botReply = response.answer;
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: botReply,
          recommendedCameraId: rId,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      
      speakText(botReply);

    } catch (e) {
      const fallbackStr = "I apologize, but I had a small hiccup connecting to our servers. Let's talk about the gear! You can ask about our damage waiver, our security deposits (completely refundable), or direct rent plans.";
      setMessages((prev) => [
        ...prev,
        { 
          id: `bot-${Date.now()}`,
          sender: "bot", 
          text: fallbackStr,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      speakText(fallbackStr);
    } finally {
      setLoading(false);
    }
  };

  // Launch local UI wizard
  const startRecommendationWizard = () => {
    setQuizActive(true);
    setQuizStep(1);
    setQuizSelections({ category: "", budget: "", extras: "" });
  };

  const handleQuizSelection = (field: "category" | "budget" | "extras", value: string) => {
    const updated = { ...quizSelections, [field]: value };
    setQuizSelections(updated);

    if (quizStep < 3) {
      setQuizStep(quizStep + 1);
    } else {
      // Quiz complete! Calculate matched model
      finishQuiz(updated);
    }
  };

  const finishQuiz = (selections: typeof quizSelections) => {
    setQuizActive(false);
    setLoading(true);

    // Compute matched Camera ID based on intelligent combination mapping
    let matchedId = 5; // Default: Sony ZV-E10 for YouTube & Creator budget friendliness
    let titleStr = "";

    const { category, budget, extras } = selections;

    if (category === "Cinema") {
      matchedId = budget === "Budget" ? 4 : 6; // Blackmagic 6K (6) or Fujifilm XT-5 (4)
    } else if (category === "Wedding") {
      matchedId = budget === "Budget" ? 7 : 2; // Sony A7 IV (2) or Nikon Z6 II (7)
    } else if (category === "Wildlife") {
      matchedId = budget === "Budget" ? 7 : 1; // Canon R5 (1) or Nikon Z6 II (7)
    } else if (category === "Vlogs") {
      matchedId = 5; // Sony ZV-E10 (5)
    } else {
      matchedId = budget === "Premium" ? 3 : (budget === "Mid" ? 4 : 5); // Nikon Z8 (3), Fujifilm (4), Sony ZV-E10 (5)
    }

    const cameraItem = camerasCache.find(c => c.id === matchedId);
    const cameraName = cameraItem ? `${cameraItem.brand} ${cameraItem.name}` : "Matching Premium Equipment";
    const accessoryText = extras === "Tripod" ? "a fluid-head master tripod" : (extras === "Battery" ? "extra high-power lithium batteries" : "clean baseline gear package");

    const promptText = `Direct recommendation summary request: Suggest camera and matching gear combo! Project style: ${category}, Budget level: ${budget}, Special additions: ${extras}. Recommend camera ID ${matchedId} (${cameraName}) with accessory focus on ${accessoryText}. Tell me why this fits my shoot perfectly.`;

    handleSend(promptText, matchedId);
  };

  const resetChat = () => {
    if (confirm("Are you sure you want to clear your conversation history and reset the AI assistant?")) {
      const initialTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages([
        {
          id: "initial-reset",
          sender: "bot",
          text: `AI Agent Terminal has been restarted. ⚡\n\nHow can I help you optimize your cine production today? Ask about security deposits, rental packages, or recommended wedding cinema presets.`,
          timestamp: initialTime
        }
      ]);
      setQuizActive(false);
      window.speechSynthesis?.cancel();
    }
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (nextMute) {
      window.speechSynthesis?.cancel(); // stop immediately on mute
    } else {
      // Speak the last bot message as a audio test
      const botMsgs = messages.filter(m => m.sender === "bot");
      if (botMsgs.length > 0) {
        speakText(botMsgs[botMsgs.length - 1].text);
      }
    }
  };

  const recommendationPrompts = [
    { label: "📸 Wedding Gear Options", prompt: "Suggest me the best camera for dynamic Wedding shoots." },
    { label: "🦅 Wildlife / Sports", prompt: "Recommend an ideal setup for Wildlife and Sports action." },
    { label: "🎬 Cine Filmmaking Spec", prompt: "What is your best camera setup for filmmaking and cinema production?" },
    { label: "💴 Pricing & Deposits FAQ", prompt: "How do security deposits and rental pricing calculations work?" },
    { label: "🛡️ Cancellation Window", prompt: "What is your cancellation and refunds policy?" }
  ];

  return (
    <>
      {/* Floating Toggle Azure breathing assistant bubble */}
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white rounded-full p-4.5 shadow-2 shadow-[0_0_30px_rgba(59,130,246,0.35)] flex items-center gap-3.5 cursor-pointer border border-white/20 transition-all group overflow-hidden"
          id="toggle-faq"
        >
          {/* Pulsing background ray overlay */}
          <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <div className="relative">
            <Bot className="h-6 w-6 animate-pulse text-white group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-slate-900"></span>
            </span>
          </div>

          <div className="text-left hidden md:block select-none">
            <p className="font-bold text-[12px] tracking-wide uppercase leading-none font-display">AI Cine Assistant</p>
            <p className="text-[9px] text-blue-200/95 font-mono font-medium leading-none mt-1">Live & Ready to assist</p>
          </div>
        </motion.button>
      </div>

      {/* Floating Glassmorphic Intelligent Assistant Dialog Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="fixed bottom-26 right-6 w-full max-w-sm sm:max-w-md bg-slate-950/95 border border-white/12 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col h-[580px] backdrop-blur-xl font-sans"
            id="faq-panel"
          >
            {/* Ambient visual gradient glow background */}
            <div className="absolute top-0 left-1/4 right-1/4 h-[80px] bg-gradient-to-b from-blue-500/10 via-indigo-500/5 to-transparent blur-2xl pointer-events-none rounded-full" />

            {/* Chatbot Header */}
            <div className="bg-slate-900/80 text-white px-4.5 py-4 flex items-center justify-between border-b border-white/8 relative z-10">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-500/20 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                  <Sparkles className="h-4.5 w-4.5 text-white animate-spin [animation-duration:8s] relative z-10" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-display text-[13px] uppercase tracking-wider text-white">SD Cine Expert AI</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mt-0.5" />
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">Gemini-3.5-Flash Active</p>
                </div>
              </div>
              
              {/* Utility Operations Controls */}
              <div className="flex items-center gap-2.5">
                {/* Voice Toggle button */}
                <button 
                  onClick={toggleMute}
                  type="button"
                  title={isMuted ? "Unmute voice reader" : "Mute voice narration"}
                  className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                    isMuted 
                      ? "text-slate-500 border-white/5 hover:text-slate-300 hover:bg-white/5" 
                      : "text-blue-400 border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/20"
                  }`}
                >
                  {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>

                {/* Reset Conversation */}
                <button
                  onClick={resetChat}
                  type="button"
                  title="Reset chatbot logs"
                  className="p-1.5 text-slate-500 hover:text-rose-400 border border-white/5 hover:border-rose-500/20 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>

                {/* Close Panel */}
                <button 
                  onClick={() => setIsOpen(false)} 
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer p-1.5 hover:bg-white/5 rounded-lg border border-transparent hover:border-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages Log Area */}
            <div className="flex-1 overflow-y-auto p-4.5 space-y-4 bg-transparent relative z-10 custom-chat-scroll scrollbar-thin scrollbar-thumb-white/10">
              <AnimatePresence initial={false}>
                {messages.map((m) => {
                  const isBot = m.sender === "bot";
                  
                  // Check if this message recommends a specific preloaded camera
                  const matchedCamera = m.recommendedCameraId 
                    ? camerasCache.find(c => c.id === m.recommendedCameraId) 
                    : null;

                  return (
                    <motion.div 
                      key={m.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
                    >
                      {/* Avatar */}
                      {isBot && (
                        <div className="h-7 w-7 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center shrink-0 self-start mt-0.5 shadow-sm">
                          <Bot className="h-4 w-4 text-blue-400" />
                        </div>
                      )}

                      <div className={`max-w-[85%] space-y-1.5`}>
                        {/* Message body */}
                        <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-lg border relative group/msg ${
                          !isBot 
                            ? "bg-blue-600 border-blue-500 text-white rounded-tr-none shadow-blue-500/10" 
                            : "bg-slate-900/90 border-white/8 text-slate-200 rounded-tl-none shadow-black/40 backdrop-blur-md"
                        }`}>
                          <p className="whitespace-pre-wrap leading-relaxed select-text tracking-wide">{m.text}</p>
                          
                          {/* Speak helper inline for discrete audio reading */}
                          {isBot && (
                            <button
                              onClick={() => {
                                // temporarily unmute for this line, speak, and restore
                                if ("speechSynthesis" in window) {
                                  window.speechSynthesis.cancel();
                                  const utterance = new SpeechSynthesisUtterance(m.text.replace(/\*\*|##|---|`|_/g, ""));
                                  utterance.rate = 1.05;
                                  window.speechSynthesis.speak(utterance);
                                }
                              }}
                              className="absolute right-2 bottom-1.5 opacity-0 group-hover/msg:opacity-100 transition-opacity bg-slate-950/80 p-1 rounded hover:text-blue-300 text-slate-500 text-[9px] font-mono font-medium flex items-center gap-1 border border-white/10 cursor-pointer"
                              title="Speak this message"
                            >
                              <Volume2 className="h-2.5 w-2.5" /> Read
                            </button>
                          )}
                        </div>

                        {/* HIGH-TECH DYNAMIC PRODUCT INTERACTIVE CARD */}
                        {isBot && matchedCamera && (
                          <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-gradient-to-b from-slate-900 to-slate-950 border border-blue-500/30 rounded-2xl p-3.5 space-y-3.5 shadow-xl shadow-blue-950/20 relative overflow-hidden"
                          >
                            <div className="absolute top-0 right-0 bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-bl-xl border-l border-b border-blue-500/20 text-[8px] font-bold font-mono uppercase tracking-wider flex items-center gap-1 animate-pulse">
                              <Zap className="h-2.5 w-2.5" /> MATCHED RIG
                            </div>

                            <div className="flex gap-3">
                              {/* Camera thumbnail image with full fallback */}
                              <div className="h-14 w-20 rounded-xl bg-slate-955 border border-white/10 overflow-hidden shrink-0 flex items-center justify-center p-1 bg-slate-950/50">
                                <img 
                                  src={matchedCamera.image_url} 
                                  alt={matchedCamera.name} 
                                  className="h-full w-full object-contain transition-transform hover:scale-110"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              
                              <div className="space-y-1 overflow-hidden">
                                <span className="text-[10px] text-blue-400 font-bold uppercase font-mono leading-none block">{matchedCamera.brand}</span>
                                <h4 className="text-xs font-black text-white truncate pr-14 leading-tight">{matchedCamera.name}</h4>
                                <div className="flex items-center gap-3 mt-1 text-[10px]">
                                  <span className="text-slate-400 font-semibold">{matchedCamera.sensor_type}</span>
                                  <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.2 rounded text-emerald-300 font-bold font-mono">Qty: {matchedCamera.available_qty}/{matchedCamera.quantity}</span>
                                </div>
                              </div>
                            </div>

                            {/* Accessory checklist status summary */}
                            <div className="border-t border-b border-white/5 py-2 flex justify-between items-center text-[11px] font-semibold text-slate-300">
                              <span className="flex items-center gap-1.5 text-slate-400 font-normal">Daily Rate:</span>
                              <span className="text-white font-bold font-mono">₹{matchedCamera.rental_price.toLocaleString()}/day</span>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectCamera(matchedCamera.id);
                                  setIsOpen(false);
                                }}
                                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 hover:scale-101 hover:-translate-y-0.2 active:scale-98 transition-all cursor-pointer font-mono uppercase tracking-wider"
                              >
                                Book This Rig <ArrowRight className="h-3 w-3" />
                              </button>
                            </div>
                          </motion.div>
                        )}

                        {/* Timestamp markup */}
                        <span className={`text-[9px] text-slate-500 block font-mono ${isBot ? "text-left pl-1" : "text-right pr-1"}`}>
                          {m.timestamp}
                        </span>
                      </div>
                      
                      {/* User Avatar */}
                      {!isBot && (
                        <div className="h-7 w-7 rounded-lg bg-blue-600/15 border border-blue-500/25 flex items-center justify-center shrink-0 self-end mb-3 mr-0.5">
                          <User className="h-3.5 w-3.5 text-blue-400" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Chatbot guided active questionnaire wizard */}
              {quizActive && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-4.5 space-y-4 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-bl-xl text-[8px] font-bold font-mono uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                    <Sparkles className="h-3 w-3 text-indigo-400" /> Match Assistant
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xs font-black tracking-wide text-white uppercase font-mono flex items-center gap-1.5">
                      <Flame className="h-4 w-4 text-orange-500" /> interactive matching engine
                    </h4>
                    <p className="text-[10px] text-slate-400">Step {quizStep} of 3 • Custom cine calibration quiz</p>
                  </div>

                  {/* Step 1: Shoot Category */}
                  {quizStep === 1 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-slate-300">Question 1: What style of shoot are you capturing?</p>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { key: "Cinema", label: "🎬 Cinematic Filmmaking" },
                          { key: "Wedding", label: "💍 Weddings & Ceremonies" },
                          { key: "Wildlife", label: "🦅 Swift Action & Wildlife" },
                          { key: "Vlogs", label: "🤳 Creator Vlogs & YouTube" },
                          { key: "General", label: "📸 General Photography" }
                        ].map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleQuizSelection("category", opt.key)}
                            className="w-full text-left bg-slate-950 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/20 text-slate-300 hover:text-indigo-200 px-3.5 py-2 rounded-xl text-xs font-semibold font-mono transition-all hover:scale-101 cursor-pointer flex items-center justify-between"
                          >
                            <span>{opt.label}</span>
                            <ArrowRight className="h-3 w-3 text-slate-600" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 2: Budget tier */}
                  {quizStep === 2 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-slate-300">Question 2: What daily budget parameters are we adhering to?</p>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { key: "Budget", label: "💵 Budget Friendly (Under ₹1,500/day)" },
                          { key: "Mid", label: "💳 Value Professional (₹1,500 - ₹2,500/day)" },
                          { key: "Premium", label: "💎 Elite Production (₹2,500+/day)" }
                        ].map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleQuizSelection("budget", opt.key)}
                            className="w-full text-left bg-slate-950 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/20 text-slate-300 hover:text-indigo-200 px-3.5 py-2 rounded-xl text-xs font-semibold font-mono transition-all hover:scale-101 cursor-pointer flex items-center justify-between"
                          >
                            <span>{opt.label}</span>
                            <ArrowRight className="h-3 w-3 text-slate-600" />
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setQuizStep(1)}
                        className="text-[10px] text-slate-500 hover:text-white font-mono flex items-center gap-1 pt-1.5 transition-colors"
                      >
                        <ArrowLeft className="h-3 w-3" /> Back to shoot style
                      </button>
                    </div>
                  )}

                  {/* Step 3: Accessories */}
                  {quizStep === 3 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-slate-300">Question 3: Select accessory configurations to include in package:</p>
                      <div className="grid grid-cols-1 gap-2">
                        {[
                          { key: "Tripod", label: "🔭 Fluid-Head Pro Tripod (+₹150/d)" },
                          { key: "Battery", label: "🔋 Spare High-Capacity Battery (+₹100/d)" },
                          { key: "None", label: "❌ Camera Body Only" }
                        ].map(opt => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleQuizSelection("extras", opt.key)}
                            className="w-full text-left bg-slate-950 hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/20 text-slate-300 hover:text-indigo-200 px-3.5 py-2 rounded-xl text-xs font-semibold font-mono transition-all hover:scale-101 cursor-pointer flex items-center justify-between"
                          >
                            <span>{opt.label}</span>
                            <ArrowRight className="h-3 w-3 text-slate-600" />
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setQuizStep(2)}
                        className="text-[10px] text-slate-500 hover:text-white font-mono flex items-center gap-1 pt-1.5 transition-colors"
                      >
                        <ArrowLeft className="h-3 w-3" /> Back to budget
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Bot thinking placeholder */}
              {loading && (
                <div className="flex justify-start">
                  <div className="h-7 w-7 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center shrink-0 self-start shadow-sm">
                    <Bot className="h-4 w-4 text-blue-500 animate-spin" />
                  </div>
                  <div className="bg-slate-900/60 rounded-2xl px-4 py-3 shadow-md border border-white/5 rounded-bl-none backdrop-blur-md flex items-center gap-2.5 max-w-[85%] ml-2.5">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.18s]"></span>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.36s]"></span>
                    <span className="text-[10px] text-slate-400 font-mono pl-1">Gemini AI reasoning...</span>
                  </div>
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            {/* AI Recommendation Engine Trigger Button */}
            {!quizActive && (
              <div className="px-4.5 py-1.5 border-t border-white/6 bg-slate-950/80 flex items-center justify-between z-10">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider font-mono">Unsure of your setup?</span>
                <button
                  type="button"
                  onClick={startRecommendationWizard}
                  className="text-[10px] font-extrabold text-blue-400 bg-blue-500/10 border border-blue-500/20 hover:border-blue-500/40 hover:bg-blue-600 hover:text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer font-mono uppercase tracking-widest hover:scale-102 active:scale-95"
                >
                  <Sparkles className="h-3 w-3 animate-spin [animation-duration:5s]" /> Start Match Guide
                </button>
              </div>
            )}

            {/* Quick pre-configured recommendations pill scrollbar */}
            <div className="bg-slate-950/40 px-4.5 py-2.5 border-t border-white/8 relative z-10">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block mb-1.5 font-mono">Quick Recommendations FAQ</span>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none whitespace-nowrap">
                {recommendationPrompts.map((rec, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(rec.prompt)}
                    className="text-[10px] bg-slate-900 border border-white/5 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-300 rounded-full px-3 py-1 text-slate-300 transition-all cursor-pointer scroll-smooth inline-block select-none"
                  >
                    {rec.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chatbot Input Send Box */}
            <div className="p-3 bg-slate-950/65 border-t border-white/8 flex gap-2.5 relative z-10 items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSend(input);
                  }
                }}
                disabled={quizActive}
                placeholder={quizActive ? "Questionnaire active above..." : "Ask pricing, refund terms, wedding advise..."}
                className="flex-1 bg-slate-950/80 border border-white/8 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-semibold disabled:opacity-40"
              />
              <button
                type="button"
                onClick={() => handleSend(input)}
                disabled={quizActive || !input.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white w-10 h-10 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 disabled:cursor-not-allowed hover:scale-102 active:scale-95 shadow-lg shadow-blue-500/10"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
