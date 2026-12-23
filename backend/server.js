"use strict";
/* Quanta backend API — plain Node.js, no dependencies. Deploy on Render. */
const http = require("http");
const crypto = require("crypto");

const PORT = process.env.PORT || 10000;

function reply(text, language) {
  const raw = String(text || "");
  const s = " " + raw.toLowerCase().trim() + " ";
  const lang = ["tanglish", "english", "tamil"].includes(language) ? language : "tanglish";
  const has = (...ws) => ws.some((w) => s.includes(w));
  const pick = (o) => o[lang];

  const math = raw.replace(/,/g, "").match(/(-?\d+(?:\.\d+)?)\s*([+\-*/x×])\s*(-?\d+(?:\.\d+)?)/);
  if (math && has("+", "-", "*", "/", "x", "×", "=")) {
    const a = parseFloat(math[1]), b = parseFloat(math[3]), op = math[2];
    let r = op === "+" ? a + b : op === "-" ? a - b : (op === "*" || op === "x" || op === "×") ? a * b : (b === 0 ? "∞" : a / b);
    if (typeof r === "number") r = Math.round(r * 10000) / 10000;
    return pick({
      tanglish: `Answer: ${a} ${op} ${b} = ${r}\n\nVera calculation illa kelvi irundha kelunga!`,
      english: `Answer: ${a} ${op} ${b} = ${r}\n\nAsk me another calculation or question anytime!`,
      tamil: `பதில்: ${a} ${op} ${b} = ${r}\n\nவேறு கணக்கு அல்லது கேள்வி இருந்தால் கேளுங்கள்!`
    });
  }
  if (has("leave letter", "leave application", "விடுப்பு கடிதம்", "viduppu", "permission letter"))
    return pick({
      tanglish: "Leave letter ready! Idha copy panni unga details fill pannunga:\n\nRespected Sir/Madam,\n\nI am [unga peru], studying/working in [class / department]. Due to [reason — fever / family function / personal work], I will not be able to attend on [date]. Kindly grant me leave for [number] day(s). I will complete the missed work after returning.\n\nThank you.\nYours faithfully,\n[Unga peru]\n[Date]\n\nPeru, reason, date sollunga — naan full-a fill panni ready panni tharen.",
      english: "Your leave letter is ready — copy it and fill in your details:\n\nRespected Sir/Madam,\n\nI am [your name], studying/working in [class / department]. Due to [reason — fever / family function / personal work], I will not be able to attend on [date]. Kindly grant me leave for [number] day(s). I will complete the missed work after returning.\n\nThank you.\nYours faithfully,\n[Your name]\n[Date]\n\nTell me your name, reason and date — I'll fill it in completely for you.",
      tamil: "விடுப்பு கடிதம் தயார்! இதை copy செய்து உங்கள் விவரங்களை நிரப்புங்கள்:\n\nRespected Sir/Madam,\n\nI am [உங்கள் பெயர்], studying/working in [class / department]. Due to [காரணம் — fever / family function / personal work], I will not be able to attend on [date]. Kindly grant me leave for [number] day(s). I will complete the missed work after returning.\n\nThank you.\nYours faithfully,\n[உங்கள் பெயர்]\n[Date]\n\nபெயர், காரணம், தேதி சொல்லுங்கள் — முழுமையாக நிரப்பித் தருகிறேன்."
    });
  if (has("essay", "katturai", "கட்டுரை", "write a", "ezhudhi kodu", "letter ezhudhu", "message ezhudhu"))
    return pick({
      tanglish: "Writing help ready! Enna ezhudhanum-nu sollunga:\n\n✉️ Leave letter / application\n📝 Essay / paragraph (school, exam)\n💬 Message — friend, teacher, illa office-ku\n🎂 Wishes — birthday, congratulations\n\nTopic-um, yaaruku, evlo perusa venum-nu sollunga. Naan full-a ezhudhi tharen, neenga copy panni use pannalam.",
      english: "I can help you write! Tell me what you need:\n\n✉️ Leave letter / application\n📝 Essay / paragraph (school, exam)\n💬 A message — to a friend, teacher, or office\n🎂 Wishes — birthday, congratulations\n\nTell me the topic, who it's for, and how long it should be. I'll write the full thing — just copy and use it.",
      tamil: "எழுத உதவுகிறேன்! என்ன எழுத வேண்டும் என்று சொல்லுங்கள்:\n\n✉️ விடுப்பு கடிதம் / விண்ணப்பம்\n📝 கட்டுரை / பத்தி (பள்ளி, தேர்வு)\n💬 செய்தி — நண்பர், ஆசிரியர், அலுவலகத்திற்கு\n🎂 வாழ்த்துகள் — பிறந்தநாள், பாராட்டு\n\nதலைப்பு, யாருக்கு, எவ்வளவு பெரிதாக வேண்டும் என்று சொல்லுங்கள். முழுமையாக எழுதித் தருகிறேன்."
    });
  if (has("code", "coding", "program", "python", "javascript", "html", "css", "error fix", "website build", "app build"))
    return pick({
      tanglish: "Coding help pannalam! 💻\n\nEnna build panna poringa-nu sollunga:\n• Website / web app (HTML, CSS, JavaScript)\n• Python / Java / C program\n• Error fix panna (error message-a paste pannunga)\n• Concept puriya (eg: loop, function, API na enna)\n\nExample: 'HTML-la oru login page code kodu' illa 'Python-la calculator program kodu' nu kelunga — code-um, adhu eppadi work aagum-nu explanation-um tharen.",
      english: "Let's code! 💻\n\nTell me what you want to build:\n• A website / web app (HTML, CSS, JavaScript)\n• A Python / Java / C program\n• Fix an error (paste the error message)\n• Understand a concept (e.g. what is a loop, function, API)\n\nFor example, ask: 'Give me HTML code for a login page' or 'Python calculator program' — I'll give the code plus an explanation of how it works.",
      tamil: "Coding உதவி செய்யலாம்! 💻\n\nஎன்ன உருவாக்கப் போகிறீர்கள் என்று சொல்லுங்கள்:\n• Website / web app (HTML, CSS, JavaScript)\n• Python / Java / C program\n• Error சரிசெய்ய (error message-ஐ paste செய்யுங்கள்)\n• Concept புரிய (எ.கா: loop, function, API என்றால் என்ன)\n\nஎடுத்துக்காட்டு: 'HTML-இல் login page code கொடு' அல்லது 'Python calculator program கொடு' என்று கேளுங்கள் — code-உம் விளக்கமும் தருகிறேன்."
    });
  if (has("padippu", "padikka", "study", "exam", "timetable", "படிப்பு", "தேர்வு", "homework", "subject"))
    return pick({
      tanglish: "Padippu plan — simple-a, aana effective-a:\n\n📚 1. Mudhal-la enna padikanum-nu list podunga (subject / chapter)\n⏰ 2. 25 mins padippu + 5 mins break (Pomodoro) — phone silent-la veinga\n✍️ 3. Padichadha unga sondha vaarthai-la notebook-la ezhudhunga\n🔁 4. Adutha naal 10 mins revision — marakka maatinga\n❓ 5. Puriyaadha idathula mark panni enakku kelunga, easy-a explain pandren\n\nEnna subject / exam-ku padikiringa? Sollunga, daily timetable poduren.",
      english: "Here's a simple but effective study plan:\n\n📚 1. List what you need to study (subject / chapters)\n⏰ 2. Study 25 minutes + 5 minutes break (Pomodoro) — phone on silent\n✍️ 3. Write what you learned in your own words\n🔁 4. Revise 10 minutes the next day — you won't forget\n❓ 5. Mark what you didn't understand and ask me\n\nWhich subject or exam? Tell me and I'll make a daily timetable.",
      tamil: "படிப்புத் திட்டம் — எளிமையாக, ஆனால் பயனுள்ளதாக:\n\n📚 1. என்ன படிக்க வேண்டும் என்று பட்டியல் போடுங்கள்\n⏰ 2. 25 நிமிடம் படிப்பு + 5 நிமிடம் இடைவேளை — phone silent-இல் வையுங்கள்\n✍️ 3. படித்ததை உங்கள் சொந்த வார்த்தையில் எழுதுங்கள்\n🔁 4. அடுத்த நாள் 10 நிமிடம் revision\n❓ 5. புரியாத இடத்தைக் குறித்து என்னிடம் கேளுங்கள்\n\nஎந்தப் பாடம் / தேர்வு? சொல்லுங்கள், தினசரி அட்டவணை போடுகிறேன்."
    });
  if (has("business", "தொழில்", "startup", "earn", "sambadhik", "சம்பாதிக்க"))
    return pick({
      tanglish: "Oru pudhu business idea:\n\n📱 Small shops-ku Instagram / WhatsApp marketing service\n• Mudhal-la 2-3 kadai-ku free-a panni kaatunga\n• Photo, offer post, WhatsApp status — phone-la irundhe pannalam\n• Result vandha monthly ₹1,000–3,000 charge pannalam\n• Investment romba kammi, skill dhaan mukkiyam\n\nVera style venuma — online, food, illa service? Sollunga, adha detail-a plan poduren.",
      english: "A fresh business idea:\n\n📱 Instagram / WhatsApp marketing service for small shops\n• Do it free for 2–3 shops first and show results\n• Photos, offer posts, WhatsApp status — all from your phone\n• Then charge ₹1,000–3,000 monthly\n• Almost no investment; skill matters most\n\nWant a different style — online, food, or service? I'll plan it in detail.",
      tamil: "ஒரு புதிய தொழில் யோசனை:\n\n📱 சிறு கடைகளுக்கு Instagram / WhatsApp marketing சேவை\n• முதலில் 2-3 கடைகளுக்கு இலவசமாகச் செய்து காட்டுங்கள்\n• Photo, offer post, WhatsApp status — phone-இல் இருந்தே செய்யலாம்\n• முடிவு வந்தால் மாதம் ₹1,000–3,000 வாங்கலாம்\n• முதலீடு மிகக் குறைவு\n\nவேறு பாணி வேண்டுமா — online, உணவு, அல்லது சேவை?"
    });
  if (has("idea", "யோசனை"))
    return pick({
      tanglish: "Pudhu idea venuma? Indha 3-la onnu pick pannunga:\n\n💡 1. Daily habit tracker app — friends-um use pannalam\n📱 2. Small shops-ku WhatsApp/Instagram marketing service\n🎥 3. Tanglish tech tips YouTube / Reels channel\n\nEdhu pudichiruku? Eppadi start panna, enna venum, first step enna — ellame detail-a plan poduren.",
      english: "Want a fresh idea? Pick one of these 3:\n\n💡 1. A daily habit tracker app\n📱 2. WhatsApp/Instagram marketing for small shops\n🎥 3. A Tanglish tech-tips YouTube / Reels channel\n\nWhich do you like? I'll plan how to start, what you need, and the first step.",
      tamil: "புதிய யோசனை வேண்டுமா? இந்த 3-இல் ஒன்றைத் தேர்ந்தெடுங்கள்:\n\n💡 1. தினசரி பழக்க tracker app\n📱 2. சிறு கடைகளுக்கு WhatsApp/Instagram marketing\n🎥 3. Tanglish tech tips YouTube / Reels channel\n\nஎது பிடித்திருக்கிறது? விரிவாகத் திட்டமிடுகிறேன்."
    });
  if (has("goal", "இலக்கு", "plan podu", "day plan", "நாள் திட்டம்", "today plan", "schedule", "plan"))
    return pick({
      tanglish: "Seri, oru nalla plan podalam:\n\n🌅 Morning — ezhundhu, water kudichu, 10 mins walk / sunlight\n📚 Focus time — mukkiyamana oru velaiya first mudinga (phone silent)\n🍽️ Lunch — nalla saapidu, konjam rest\n💪 Evening — 30 mins exercise illa walk\n🌙 Night — naalaiku 3 mukkiyamana vishayam ezhudhi vechu, seekiram thoongunga\n\n🎯 Goals section-la unga ilakkugal add panni daily progress track pannalam.\nUngaloda goal / schedule sollunga, innum personal-a plan poduren.",
      english: "Let's make a good plan:\n\n🌅 Morning — wake up, drink water, 10 minutes walk / sunlight\n📚 Focus time — finish your most important task first (phone silent)\n🍽️ Lunch — eat well, rest a little\n💪 Evening — 30 minutes exercise or a walk\n🌙 Night — write tomorrow's top 3 things, sleep early\n\n🎯 Add your goals in the Goals section and track daily progress.\nTell me your goal / schedule and I'll make it personal.",
      tamil: "சரி, ஒரு நல்ல திட்டம் போடலாம்:\n\n🌅 காலை — எழுந்து, தண்ணீர் குடித்து, 10 நிமிடம் நடை\n📚 கவன நேரம் — முக்கியமான வேலையை முதலில் முடியுங்கள்\n🍽️ மதியம் — நன்றாக சாப்பிட்டு, கொஞ்சம் ஓய்வு\n💪 மாலை — 30 நிமிடம் உடற்பயிற்சி அல்லது நடை\n🌙 இரவு — நாளைய 3 முக்கிய விஷயங்களை எழுதி, சீக்கிரம் தூங்குங்கள்\n\n🎯 இலக்குகள் பகுதியில் இலக்குகளைச் சேர்த்து முன்னேற்றத்தைக் கண்காணிக்கலாம்."
    });
  if (has("health", "ஆரோக்கிய", "exercise", "weight", "udambu", "உடம்பு"))
    return pick({
      tanglish: "Simple health tips:\n\n💧 Daily 2-3 litre water kudinga\n🚶 Daily 30 mins walk / exercise\n😴 7-8 hours thoongunga; thoonguradhukku 30 mins munnadi phone vechudunga\n🥗 Kaai, pazham adhigam; junk kammi\n🧘 Stress vandha 5 mins deep breathing\n\nEdhula irundhu start pannalam?",
      english: "Simple health tips:\n\n💧 Drink 2–3 litres of water daily\n🚶 Walk or exercise 30 minutes a day\n😴 Sleep 7–8 hours; phone away 30 minutes before bed\n🥗 More vegetables and fruit, less junk\n🧘 5 minutes deep breathing when stressed\n\nWhich one shall we start with?",
      tamil: "எளிய ஆரோக்கியக் குறிப்புகள்:\n\n💧 தினமும் 2-3 லிட்டர் தண்ணீர்\n🚶 தினமும் 30 நிமிடம் நடை / உடற்பயிற்சி\n😴 7-8 மணி நேரம் தூக்கம்\n🥗 காய், பழம் அதிகம்; junk குறைவு\n🧘 மன அழுத்தத்தில் 5 நிமிடம் ஆழ்ந்த மூச்சு\n\nஎதில் இருந்து தொடங்கலாம்?"
    });
  if (has("motivation", "ஊக்கம்", "sad", "kashtam", "மனசு", "tired", "bore", "mudiyala"))
    return pick({
      tanglish: "Neenga ninaikuradha vida neenga strong. 💪\n\n• Periya goal-a chinna chinna step-a pirichukonga\n• Inniki oru chinna step mattum edunga — adhu podhum\n• Thappu vandha adhu failure illa, learning\n• Daily 1% improvement = oru varushathula periya maaruthal\n\nSollunga, inniki unga first chinna step enna? Naan kooda irukken.",
      english: "You are stronger than you think. 💪\n\n• Break the big goal into small steps\n• Take just one small step today — that's enough\n• A mistake is learning, not failure\n• 1% better daily = a huge change in a year\n\nTell me, what's your first small step today? I'm with you.",
      tamil: "நீங்கள் நினைப்பதைவிட வலிமையானவர். 💪\n\n• பெரிய இலக்கைச் சிறிய படிகளாகப் பிரியுங்கள்\n• இன்று ஒரு சிறிய அடி மட்டும் எடுங்கள்\n• தவறு என்பது கற்றல், தோல்வி அல்ல\n• தினமும் 1% முன்னேற்றம் = ஒரு வருடத்தில் பெரிய மாற்றம்\n\nஇன்று உங்கள் முதல் சிறிய அடி என்ன? நான் உடன் இருக்கிறேன்."
    });
  if (has("kadhai", "story", "கதை"))
    return pick({
      tanglish: "Oru chinna kadhai:\n\nOru oorla oru chinna payyan daily oru sedi-ku water oothinan. Ellarum sirichanga — 'idhu eppo perusaagum?' nu. Aana avan daily vittama water oothinan. Konja varushathula andha maram oorukke nizhal-um pazham-um kuduthuchu.\n\nMoral: daily chinna chinna effort dhaan periya result tharum. 🌱\n\nInnor kadhai venuma?",
      english: "A short story:\n\nIn a village, a young boy watered a tiny plant every day. Everyone laughed — 'when will that ever grow?' But he never stopped. In a few years, that tree gave shade and fruit to the whole village.\n\nMoral: small daily efforts create big results. 🌱\n\nWant another story?",
      tamil: "ஒரு சிறிய கதை:\n\nஒரு ஊரில் ஒரு சிறுவன் தினமும் ஒரு சிறிய செடிக்குத் தண்ணீர் ஊற்றினான். எல்லோரும் சிரித்தார்கள். ஆனால் அவன் விடாமல் தண்ணீர் ஊற்றினான். சில வருடங்களில் அந்த மரம் ஊருக்கே நிழலும் பழமும் கொடுத்தது.\n\nநீதி: தினசரி சிறிய முயற்சிகள்தான் பெரிய முடிவைத் தரும். 🌱"
    });
  if (has("eppadi iruk", "how are you", "எப்படி இருக்க", "nalla irukkiya", "saptiya", "saaptiya"))
    return pick({
      tanglish: "Naan nalla irukken, thanks! 😊 Neenga eppadi irukkinga?\n\nInniku edhavadhu plan irukka? Venumna naan help pandren:\n• Day plan podalam\n• Oru idea sollalam\n• Padippu / velai plan podalam\n\nSollunga, enna pannalam?",
      english: "I'm doing great, thanks! 😊 How about you?\n\nAnything planned today? I can help with:\n• A day plan\n• A fresh idea\n• A study / work plan\n\nTell me, what shall we do?",
      tamil: "நான் நன்றாக இருக்கிறேன், நன்றி! 😊 நீங்கள் எப்படி இருக்கிறீர்கள்?\n\nஇன்று ஏதாவது திட்டம் உள்ளதா? நான் உதவுகிறேன்:\n• நாள் திட்டம்\n• ஒரு யோசனை\n• படிப்பு / வேலைத் திட்டம்\n\nசொல்லுங்கள், என்ன செய்யலாம்?"
    });
  if (has("vanakkam", "hello", " hi ", " hey", "வணக்கம்", " hai "))
    return pick({
      tanglish: "Vanakkam! Naan Quanta, ungaloda personal assistant. 😊\n\nEnnala idhellam panna mudiyum:\n💬 Kelvi, plan, idea, kadhai\n✉️ Leave letter, essay, message ezhudha\n📚 Padippu plan, timetable\n💻 Coding help\n📞 Voice call-la pesalam\n\nEnna help venum? Sollunga!",
      english: "Hello! I'm Quanta, your personal assistant. 😊\n\nI can help with:\n💬 Questions, plans, ideas, stories\n✉️ Leave letters, essays, messages\n📚 Study plans and timetables\n💻 Coding help\n📞 Voice calls\n\nHow can I help you today?",
      tamil: "வணக்கம்! நான் Quanta, உங்கள் தனிப்பட்ட உதவியாளர். 😊\n\nஎன்னால் இவற்றில் உதவ முடியும்:\n💬 கேள்வி, திட்டம், யோசனை, கதை\n✉️ விடுப்பு கடிதம், கட்டுரை, செய்தி\n📚 படிப்புத் திட்டம், அட்டவணை\n💻 Coding உதவி\n📞 குரல் அழைப்பு\n\nஎன்ன உதவி வேண்டும்? சொல்லுங்கள்!"
    });
  if (has("un peru", "your name", "உன் பெயர்", "who are you", "nee yaaru", "ne yaaru", "நீ யார்", "enna panna mudiyum", "features", "help", "உதவி"))
    return pick({
      tanglish: "Naan Quanta, ungaloda personal AI assistant. ✨\n\nEnnala panna mudiyuradhu:\n💬 Arattai — kelvi, plan, idea, kadhai, joke\n✉️ Writing — leave letter, essay, message\n📚 Study — timetable, padippu plan\n💻 Coding — code, error fix, concept explanation\n🎯 Ilakkugal — goals track panna\n💡 Yosanaigal & Noolagam — notes save panna\n🧠 Nyabagam — unga vishayangal nyabagam vechuka\n📞 Voice call — mela irukkura Azhaippu button\n\nTanglish, English, Tamil — epdi venumnaalum pesunga. Enna try pannalam?",
      english: "I'm Quanta, your personal AI assistant. ✨\n\nHere's what I can do:\n💬 Chat — questions, plans, ideas, stories, jokes\n✉️ Writing — leave letters, essays, messages\n📚 Study — timetables and study plans\n💻 Coding — code, error fixes, concept explanations\n🎯 Goals — track them daily\n💡 Ideas & Library — save your notes\n🧠 Memory — remember your things\n📞 Voice call — the Call button above\n\nTalk in English, Tanglish or Tamil. What shall we try?",
      tamil: "நான் Quanta, உங்கள் தனிப்பட்ட AI உதவியாளர். ✨\n\nஎன்னால் செய்ய முடிவது:\n💬 அரட்டை — கேள்வி, திட்டம், யோசனை, கதை\n✉️ எழுத்து — விடுப்பு கடிதம், கட்டுரை, செய்தி\n📚 படிப்பு — அட்டவணை, படிப்புத் திட்டம்\n💻 Coding — code, error சரிசெய்தல், விளக்கம்\n🎯 இலக்குகள் — தினசரி கண்காணிப்பு\n💡 யோசனைகள் & நூலகம் — குறிப்புகள்\n🧠 நினைவு — உங்கள் விஷயங்களை நினைவில் வைக்க\n📞 குரல் அழைப்பு — மேலே உள்ள பொத்தான்\n\nதமிழ், ஆங்கிலம், Tanglish — எப்படி வேண்டுமானாலும் பேசுங்கள்."
    });
  if (has("time enna", "what time", "நேரம் என்ன", "mani enna", "மணி என்ன", "time"))
    return pick({
      tanglish: "Ippo time " + new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " (India time).\n\nVera edhavadhu venuma — day plan, idea, illa oru kadhai?",
      english: "It's " + new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " (India time) right now.\n\nAnything else — a day plan, an idea, or a story?",
      tamil: "இப்போது நேரம் " + new Date().toLocaleTimeString("ta-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " (இந்திய நேரம்).\n\nவேறு ஏதாவது வேண்டுமா — நாள் திட்டம், யோசனை, அல்லது கதை?"
    });
  if (has("date enna", "today date", "இன்று தேதி", "enna kilamai", "என்ன கிழமை", "today", "inniki", "இன்று"))
    return pick({
      tanglish: "Innku " + new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) + ".\n\nInniku oru nalla plan podalama?",
      english: "Today is " + new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) + ".\n\nShall we make a good plan for today?",
      tamil: "இன்று " + new Date().toLocaleDateString("ta-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) + ".\n\nஇன்று ஒரு நல்ல திட்டம் போடலாமா?"
    });
  if (has("thanks", "thank you", "nandri", "நன்றி", "super", "nalla iruku"))
    return pick({
      tanglish: "Welcome! 😊 Ungaluku help panna sandhosham.\n\nVera edhavadhu venumna kelunga — plan, idea, letter, code, edhuva irundhaalum naan irukken.",
      english: "You're welcome! 😊 Happy to help.\n\nAsk me anything else — a plan, an idea, a letter, code, whatever you need.",
      tamil: "வரவேற்கிறேன்! 😊 உதவியதில் மகிழ்ச்சி.\n\nவேறு ஏதாவது வேண்டுமானால் கேளுங்கள் — திட்டம், யோசனை, கடிதம், code, எதுவாக இருந்தாலும் நான் இருக்கிறேன்."
    });
  if (has("bye", "paakalaam", "பார்க்கலாம்", "good night", "goodnight"))
    return pick({
      tanglish: "Seri, paakalaam! 👋\n\nNalla rest edunga. Marupadiyum venumna, naan inga dhaan iruppen — plan, idea, letter, edhuva irundhaalum kelunga. Good day!",
      english: "See you soon! 👋\n\nTake good rest. Whenever you need me — a plan, idea, letter, anything — I'll be right here. Have a great day!",
      tamil: "சரி, பார்க்கலாம்! 👋\n\nநன்றாக ஓய்வு எடுங்கள். மீண்டும் வேண்டுமானால் நான் இங்கேதான் இருப்பேன். நல்ல நாள் அமைய வாழ்த்துகள்!"
    });
  return pick({
    tanglish: "Puriyudhu! Adha pathi innum konjam detail sollunga, naan correct-a help pandren.\n\nExample-a ippadi kelunga:\n• 'Enakku oru day plan podu'\n• 'Leave letter ezhudhi kodu'\n• 'Padikka oru timetable podu'\n• 'Oru business idea sollu'\n• 'HTML code kodu'\n\nNeenga enna panna ninaikiringa?",
    english: "Got it! Tell me a little more detail and I'll help you properly.\n\nFor example, you can ask:\n• 'Make me a day plan'\n• 'Write a leave letter'\n• 'Make a study timetable'\n• 'Give me a business idea'\n• 'Give me HTML code'\n\nWhat would you like to do?",
    tamil: "புரிகிறது! அதைப் பற்றி இன்னும் கொஞ்சம் விவரம் சொல்லுங்கள், சரியாக உதவுகிறேன்.\n\nஎடுத்துக்காட்டாக இப்படிக் கேளுங்கள்:\n• 'எனக்கு ஒரு நாள் திட்டம் போடு'\n• 'விடுப்பு கடிதம் எழுதிக் கொடு'\n• 'படிக்க ஒரு அட்டவணை போடு'\n• 'ஒரு தொழில் யோசனை சொல்லு'\n• 'HTML code கொடு'\n\nநீங்கள் என்ன செய்ய நினைக்கிறீர்கள்?"
  });
}

/* ---------------- Real AI via Google Gemini (optional) ----------------
   Set GEMINI_API_KEY in the Render environment to enable. Without it (or if
   the Gemini call fails/times out) /api/chat falls back to the rule-based
   replies above, so the app never breaks. The key is only sent in the
   x-goog-api-key header — never logged, never returned to the client. */
const GEMINI_MODEL = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
const GEMINI_TIMEOUT_MS = 30000;
const MAX_HISTORY = 10;
const MAX_MESSAGE_CHARS = 4000;

function cleanText(value) {
  return String(value == null ? "" : value).trim().slice(0, MAX_MESSAGE_CHARS);
}

/* Normalise a client-supplied history/messages array into Gemini contents:
   [{ role: "user" | "model", parts: [{ text }] }]. Accepts items shaped
   { role, text } or { role, content } ("assistant" counts as "model").
   Keeps the last MAX_HISTORY turns, merges consecutive same-role turns,
   drops a leading model turn, and appends the current message unless the
   history already ends with it. */
function buildContents(message, history) {
  const turns = [];
  if (Array.isArray(history)) {
    for (const item of history) {
      if (!item || typeof item !== "object") continue;
      const text = cleanText(item.text != null ? item.text : item.content);
      if (!text) continue;
      const role = item.role === "user" ? "user" : "model";
      const last = turns[turns.length - 1];
      if (last && last.role === role) last.parts[0].text += "\n" + text;
      else turns.push({ role, parts: [{ text }] });
    }
  }
  while (turns.length && turns[0].role !== "user") turns.shift();
  const current = cleanText(message);
  const last = turns[turns.length - 1];
  if (current && !(last && last.role === "user" && last.parts[0].text === current)) {
    if (last && last.role === "user") last.parts[0].text += "\n" + current;
    else turns.push({ role: "user", parts: [{ text: current }] });
  }
  return turns.slice(-MAX_HISTORY);
}

function systemInstruction(language) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata"
  });
  const hint = language === "tamil" ? "The app language is set to Tamil."
    : language === "english" ? "The app language is set to English."
    : "The app language is set to Tanglish.";
  return [
    "You are Quanta, a friendly personal AI assistant for Prithosh.",
    "Always reply in the same language and script the user writes in: Tanglish (Tamil written in English letters) stays Tanglish, Tamil script stays Tamil, English stays English. If the user mixes languages, mirror their mix. " + hint,
    "Answer the actual question the user asked, directly and in detail. Never give a generic or unrelated reply. If something is unclear, ask one short clarifying question instead of guessing.",
    "Use the conversation history for context: remember what was said earlier in this chat and refer to it naturally.",
    "Be warm and helpful, like a good friend who knows a lot. Use short paragraphs or bullet points when they make the answer clearer. Don't be overly long for simple questions.",
    "Today is " + today + " (India). You don't have live internet access, so for very recent news, prices or scores, say you can't check live data instead of inventing facts."
  ].join("\n");
}

function buildGeminiRequest(message, history, language) {
  return {
    systemInstruction: { parts: [{ text: systemInstruction(language) }] },
    contents: buildContents(message, history),
    generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
  };
}

function parseGeminiResponse(data) {
  const parts = data && data.candidates && data.candidates[0] &&
    data.candidates[0].content && data.candidates[0].content.parts;
  if (!Array.isArray(parts)) return "";
  return parts.map((p) => (p && p.text) || "").join("").trim();
}

async function geminiReply(message, history, language) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return null;
  if (typeof fetch !== "function") return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), GEMINI_TIMEOUT_MS);
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(GEMINI_MODEL) + ":generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(buildGeminiRequest(message, history, language)),
        signal: ctrl.signal
      }
    );
    if (!res.ok) throw new Error("gemini http " + res.status);
    const text = parseGeminiResponse(await res.json());
    if (!text) throw new Error("gemini empty reply");
    return text;
  } finally {
    clearTimeout(timer);
  }
}


/* ---------------- Deploy-on-request (GitHub + Vercel) ----------------
   POST /api/deploy { title, html, pin }
   Requires Render env vars: DEPLOY_PIN, GITHUB_TOKEN, VERCEL_TOKEN.
   The PIN protects the endpoint so only Prithosh can trigger deploys.
   Token values are only sent in Authorization headers — never logged
   or returned. Missing config returns names only. */
const DEPLOY_TIMEOUT_MS = 30000;
const MAX_HTML_CHARS = 512 * 1024;

function deployMissing() {
  const missing = [];
  if (!(process.env.DEPLOY_PIN || "").trim()) missing.push("DEPLOY_PIN");
  if (!(process.env.GITHUB_TOKEN || "").trim()) missing.push("GITHUB_TOKEN");
  if (!(process.env.VERCEL_TOKEN || "").trim()) missing.push("VERCEL_TOKEN");
  return missing;
}
function pinMatches(pin) {
  const expected = (process.env.DEPLOY_PIN || "").trim();
  const given = String(pin == null ? "" : pin).trim();
  if (!expected || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function slugifyTitle(title) {
  const base = String(title || "quanta-site").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40)
    .replace(/-+$/g, "");
  return base || "quanta-site";
}
async function apiFetch(fetchImpl, url, options) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), DEPLOY_TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, Object.assign({}, options, { signal: ctrl.signal }));
    let data = null;
    try { data = await res.json(); } catch (e) { /* empty body */ }
    return { ok: res.ok, status: res.status, data };
  } finally { clearTimeout(timer); }
}
async function deploySite(body, fetchImpl) {
  fetchImpl = fetchImpl || fetch;
  const missing = deployMissing();
  if (missing.length) return { status: 503, body: { ok: false, error: "deploy_not_configured", missing } };
  if (!pinMatches(body && body.pin))
    return { status: 401, body: { ok: false, error: "wrong_pin", message: "Deploy PIN sari illa." } };
  const html = String((body && body.html) || "");
  if (!/<html[\s>]/i.test(html) || html.length > MAX_HTML_CHARS)
    return { status: 400, body: { ok: false, error: "invalid_html", message: "Complete single-file HTML venum (max 512KB)." } };

  const ghHeaders = {
    "Authorization": "Bearer " + process.env.GITHUB_TOKEN.trim(),
    "Accept": "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "quanta-deploy"
  };
  const vcHeaders = {
    "Authorization": "Bearer " + process.env.VERCEL_TOKEN.trim(),
    "Content-Type": "application/json"
  };
  const name = slugifyTitle(body.title) + "-" + crypto.randomBytes(3).toString("hex");

  const me = await apiFetch(fetchImpl, "https://api.github.com/user", { headers: ghHeaders });
  if (!me.ok || !me.data || !me.data.login)
    return { status: 502, body: { ok: false, error: "github_auth_failed", message: "GitHub token work aagala (" + me.status + ")." } };
  const owner = me.data.login;

  const repoRes = await apiFetch(fetchImpl, "https://api.github.com/user/repos", {
    method: "POST", headers: ghHeaders,
    body: JSON.stringify({ name, private: false, auto_init: false,
      description: "Deployed by Quanta" })
  });
  if (!repoRes.ok || !repoRes.data)
    return { status: 502, body: { ok: false, error: "github_repo_failed",
      message: "GitHub repo create panna mudiyala (" + repoRes.status + ")." } };
  const repo = repoRes.data;
  const repoFull = repo.full_name || (owner + "/" + name);

  const putRes = await apiFetch(fetchImpl,
    "https://api.github.com/repos/" + repoFull + "/contents/index.html", {
      method: "PUT", headers: ghHeaders,
      body: JSON.stringify({ message: "Deploy from Quanta",
        content: Buffer.from(html, "utf8").toString("base64") })
    });
  if (!putRes.ok)
    return { status: 502, body: { ok: false, error: "github_commit_failed",
      message: "GitHub-la file commit panna mudiyala (" + putRes.status + ").",
      repo: "https://github.com/" + repoFull } };

  const projRes = await apiFetch(fetchImpl, "https://api.vercel.com/v11/projects", {
    method: "POST", headers: vcHeaders,
    body: JSON.stringify({ name, framework: null,
      gitRepository: { type: "github", repo: repoFull } })
  });
  if (!projRes.ok || !projRes.data)
    return { status: 502, body: { ok: false, error: "vercel_project_failed",
      message: "Vercel project create panna mudiyala (" + projRes.status + "). GitHub repo ready.",
      repo: "https://github.com/" + repoFull } };

  const depRes = await apiFetch(fetchImpl, "https://api.vercel.com/v13/deployments", {
    method: "POST", headers: vcHeaders,
    body: JSON.stringify({ name, project: projRes.data.id || name, target: "production",
      gitSource: { type: "github", repoId: repo.id, ref: repo.default_branch || "main" } })
  });
  const url = "https://" + name + ".vercel.app";
  if (!depRes.ok)
    return { status: 502, body: { ok: false, error: "vercel_deploy_failed",
      message: "Vercel deploy start panna mudiyala (" + depRes.status + "). Repo ready, Vercel-la import panna link varum.",
      repo: "https://github.com/" + repoFull, url } };
  return { status: 200, body: { ok: true, url,
    repo: "https://github.com/" + repoFull,
    deployment: (depRes.data && (depRes.data.url ? "https://" + depRes.data.url : depRes.data.id)) || null } };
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
    return send(res, 200, {
      ok: true,
      service: "quanta-api",
      ai: Boolean((process.env.GEMINI_API_KEY || "").trim()),
      deploy: deployMissing().length === 0
    });


  if (req.method === "POST" && req.url === "/api/deploy") {
    let raw = "";
    req.on("data", (chunk) => { raw += chunk; if (raw.length > 1048576) req.destroy(); });
    req.on("end", async () => {
      let body = {};
      try { body = JSON.parse(raw || "{}"); } catch (e) { /* fall through */ }
      try {
        const result = await deploySite(body);
        return send(res, result.status, result.body);
      } catch (err) {
        console.error("Deploy failed:", err && err.message);
        return send(res, 502, { ok: false, error: "deploy_failed",
          message: "Deploy panna mudiyala, marupadiyum try pannunga." });
      }
    });
    return;
  }
  if (req.method === "POST" && req.url === "/api/chat") {
    let raw = "";
    req.on("data", (chunk) => { raw += chunk; if (raw.length > 262144) req.destroy(); });
    req.on("end", async () => {
      let body = {};
      try { body = JSON.parse(raw || "{}"); } catch (e) { /* fall through */ }
      const history = Array.isArray(body.history) ? body.history
        : Array.isArray(body.messages) ? body.messages : [];
      let message = body.message || body.text || "";
      if (!String(message).trim() && history.length) {
        const lastUser = [...history].reverse()
          .find((m) => m && m.role === "user" && String(m.text || m.content || "").trim());
        if (lastUser) message = lastUser.text || lastUser.content;
      }
      if (!String(message).trim())
        return send(res, 400, { error: "message is required" });
      try {
        const aiText = await geminiReply(message, history, body.language);
        if (aiText) return send(res, 200, { reply: aiText, source: "gemini" });
      } catch (err) {
        // Never log the key or request body — status/message only, then fall back.
        console.error("Gemini call failed, using rule-based reply:", err && err.message);
      }
      return send(res, 200, { reply: reply(message, body.language), source: "rules" });
    });
    return;
  }
  return send(res, 404, { error: "not found" });
});

if (require.main === module) {
  server.listen(PORT, () => console.log("Quanta API listening on port " + PORT));
}

/* Exported for local unit checks; unused when deployed. */
module.exports = { reply, buildContents, buildGeminiRequest, parseGeminiResponse, geminiReply, deploySite, deployMissing, slugifyTitle, server };
