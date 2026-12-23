"use strict";
/* Quanta backend API — plain Node.js, no dependencies. Deploy on Render. */
const http = require("http");

const PORT = process.env.PORT || 10000;

function reply(text, language) {
  const s = String(text || "").toLowerCase();
  const lang = ["tanglish", "english", "tamil"].includes(language) ? language : "tanglish";
  const has = (...ws) => ws.some((w) => s.includes(w));

  if (has("hi", "hello", "hey", "vanakkam", "வணக்கம்"))
    return lang === "tamil" ? "வணக்கம்! நான் Quanta. என்ன உதவி வேண்டும்?"
      : lang === "english" ? "Hello! I'm Quanta. How can I help you today?"
      : "Vanakkam! Naan Quanta. Enna help venum?";
  if (has("goal", "இலக்கு"))
    return lang === "tamil" ? "உங்கள் இலக்குகளை Goals பகுதியில் சேர்த்து முன்னேற்றத்தைக் கண்காணிக்கலாம்."
      : lang === "english" ? "Add your goals in the Goals section and track your progress there."
      : "Goals section-la unga goal-a add panni progress track pannalam.";
  if (has("idea", "யோசனை")) {
    const ideas = {
      tanglish: "Oru chinna daily habit tracker start pannunga — daily 5 nimisham podhum.",
      english: "Start a small daily habit tracker — five minutes a day is enough.",
      tamil: "ஒரு சிறிய தினசரி பழக்க டிராக்கரைத் தொடங்குங்கள் — தினமும் ஐந்து நிமிடம் போதும்."
    };
    return ideas[lang];
  }
  if (has("time", "mani", "நேரம்"))
    return new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
  if (has("date", "today", "inniki", "இன்று"))
    return new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  if (has("name", "peru", "பெயர்"))
    return lang === "tamil" ? "என் பெயர் Quanta." : lang === "english" ? "My name is Quanta." : "En peru Quanta.";
  if (has("thank", "nandri", "நன்றி"))
    return lang === "tamil" ? "மகிழ்ச்சி! வேறு ஏதாவது வேண்டுமா?"
      : lang === "english" ? "You're welcome! Anything else?"
      : "Sandhosham! Vera edhavadhu venuma?";
  if (has("help", "உதவி"))
    return lang === "tamil" ? "நான் அரட்டை, இலக்குகள், யோசனைகள், குறிப்புகள் மற்றும் நினைவில் உதவ முடியும்."
      : lang === "english" ? "I can help with chat, goals, ideas, notes and memory. Tell me what you need."
      : "Chat, goals, ideas, notes, memory — ellathulayum help panren. Enna venum-nu sollunga.";
  return lang === "tamil" ? "புரிந்தது. இன்னும் கொஞ்சம் விவரமாகச் சொல்லுங்கள், உதவுகிறேன்."
    : lang === "english" ? "Got it. Tell me a little more and I'll help as best I can."
    : "Puriyudhu. Innum konjam detail-a sollunga, help panren.";
}

function send(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(data);
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method === "GET" && (req.url === "/health" || req.url === "/"))
    return send(res, 200, { ok: true, service: "quanta-api" });

  if (req.method === "POST" && req.url === "/api/chat") {
    let raw = "";
    req.on("data", (chunk) => { raw += chunk; if (raw.length > 100000) req.destroy(); });
    req.on("end", () => {
      let body = {};
      try { body = JSON.parse(raw || "{}"); } catch (e) { /* fall through */ }
      const message = body.message || body.text || "";
      if (!String(message).trim())
        return send(res, 400, { error: "message is required" });
      return send(res, 200, { reply: reply(message, body.language) });
    });
    return;
  }
  return send(res, 404, { error: "not found" });
});

server.listen(PORT, () => console.log("Quanta API listening on port " + PORT));
