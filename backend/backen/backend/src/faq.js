const db = require('./db');

// FAQ Knowledge Base Definition
const FAQ_KNOWLEDGE_BASE = [
  {
    category: "deposit_policy",
    keywords: ["deposit", "refund", "security", "advance", "money", "caution", "refunded"],
    answer: "At SD Digitals, we collect a refundable security deposit for all equipment rentals (ranging from ₹2000 to ₹15000 depending on value). The deposit is fully refunded within 24 hours of returning the gear in original, undamaged condition."
  },
  {
    category: "damage_charges",
    keywords: ["damage", "scratch", "broken", "repair", "lost", "lens scratch", "fine", "charge"],
    answer: "If equipment is returned with minor cosmetic damage (e.g. scratch), repair costs are deducted from the deposit. If major damage/loss occurs, the client is liable for the full repair/replacement costs. We recommend inspecting gear at checkout."
  },
  {
    category: "cancel_policy",
    keywords: ["cancel", "refund booking", "fee", "reschedule", "cancellation", "delete booking"],
    answer: "Bookings cancelled at least 48 hours prior to start date receive a full deposit refund. Cancellations made within 48 hours will incur a 20% cancellation penalty to cover prep work and hold costs."
  },
  {
    category: "docs_required",
    keywords: ["id", "documents", "proof", "aadhar", "license", "pan", "verification", "what docs"],
    answer: "To rent gear, you must upload two documents: (1) a government photo ID (Aadhar Card, PAN Card, or Driving License) and (2) a local address proof (Electricity bill or Rental agreement)."
  },
  {
    category: "timing",
    keywords: ["timing", "open", "close", "pickup", "return", "hours", "sunday", "saturday"],
    answer: "Our physical pick-up point is open Monday to Saturday, 9:00 AM to 7:00 PM. Handovers or returns outside these hours can be scheduled with a delivery associate for a nominal convenience fee."
  }
];

/**
 * Clean and tokenize text
 */
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 1);
}

/**
 * Main FAQ Matcher
 */
function matchFAQ(message, sessionId = "default") {
  const queryTokens = tokenize(message);
  
  let bestMatch = null;
  let highestScore = 0;

  if (queryTokens.length > 0) {
    FAQ_KNOWLEDGE_BASE.forEach(faq => {
      // Count how many keywords in this FAQ occur in the user's message
      const matches = faq.keywords.filter(keyword => queryTokens.includes(keyword));
      
      // Compute overlap score relative to keywords in patterns
      const score = matches.length / Math.sqrt(faq.keywords.length * queryTokens.length);
      
      if (score > highestScore) {
        highestScore = score;
        bestMatch = faq;
      }
    });
  }

  // Handover logic: if similarity score is below 0.35, flag for human handover
  const CONFIDENCE_THRESHOLD = 0.35;
  let reply = "";
  let intentDetected = "unknown";
  let handedOver = false;

  if (bestMatch && highestScore >= CONFIDENCE_THRESHOLD) {
    reply = bestMatch.answer;
    intentDetected = bestMatch.category;
  } else {
    reply = "I'm sorry, I couldn't find a direct answer to that policy query. I am transferring your request to a customer support specialist from SD Digitals. An admin will follow up shortly.";
    intentDetected = "agent_handover";
    handedOver = true;
  }

  // Generate unique ID for chat log
  const chatLogId = "ch_" + Date.now() + "_" + Math.floor(Math.random() * 1000);

  // Insert chat log into database
  db.insert("chat_history", {
    id: chatLogId,
    session_id: sessionId,
    sender: "user",
    message: message,
    timestamp: new Date().toISOString(),
    intent_detected: null,
    handed_over: false
  });

  db.insert("chat_history", {
    id: chatLogId + "_reply",
    session_id: sessionId,
    sender: "bot",
    message: reply,
    timestamp: new Date().toISOString(),
    intent_detected: intentDetected,
    handed_over: handedOver
  });

  return {
    reply,
    intent_detected: intentDetected,
    handed_over: handedOver,
    score: highestScore
  };
}

module.exports = {
  matchFAQ,
  FAQ_KNOWLEDGE_BASE
};
