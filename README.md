# Quanta — Vercel (frontend) + Render (backend) free deploy

Indha package-la Quanta full-stack ready:

- `frontend/` — Quanta web UI → **Vercel**-la deploy panna
  `https://quanta-xxxx.vercel.app` maari free link varum.
- `backend/` — chinna Node.js API → **Render**-la deploy panna
  `https://quanta-api.onrender.com` maari free link varum.
- `render.yaml` — Render blueprint (one-click setup-ku).
- `public/` + `firebase.json` — pazhaya Firebase option, venumna use pannikalam.

## Step 1: Backend-a Render-la deploy pannunga (first idhu)

1. https://render.com open panni sign up / sign in pannunga
   (GitHub illa Google account use pannalam).
2. **New +** → **Blueprint** select panni, indha folder irukkura repo-va
   connect pannunga. `render.yaml` automatic-a `quanta-api` service-a
   create pannum.
   - Repo illaama manual-a panna: **New +** → **Web Service** →
     Root Directory: `backend`, Build Command: `npm install`,
     Start Command: `npm start`, Plan: **Free**.
3. Deploy mudinja udane Render oru URL tharum, example:
   `https://quanta-api.onrender.com`
4. Andha URL-oda `/health` open panni check pannunga:
   `https://quanta-api.onrender.com/health` → `{"ok":true,...}` varanum.

## Step 2: Frontend-a Vercel-la deploy pannunga

1. Mudhala `frontend/index.html`-la backend URL set pannunga:
   file-oda top-la `window.QUANTA_API_BASE = "https://quanta-api.onrender.com";`
   nu oru line irukkum — Render kudutha unga real URL-a anga podunga.
2. https://vercel.com open panni sign up / sign in pannunga
   (GitHub illa Google account use pannalam).
3. **Add New** → **Project** → repo-va import pannunga.
   - Root Directory: `frontend`
   - Framework Preset: **Other** (build command edhuvum thevai illa)
4. **Deploy** click pannunga. Mudinja udane link varum, example:
   `https://quanta-xxxx.vercel.app`
5. Andha link-a yarukkum share pannalam — phone-layum computer-layum
   Muse app illaama direct-a open aagum.

## Mukkiyamana notes

- **Render free tier thoongum:** konja neram use pannala-na backend sleep
  aayidum. Adutha message-ku reply vara 30–60 seconds aagalam. Adhuvaraikkum
  frontend local basic reply kudukum, so app eppovum work aagum.
- **AI replies:** ippo backend-um frontend-um basic rule-based replies dhaan
  tharum. Real AI reply venumna, aprom oru AI API key-a Render-la
  Environment Variable-a add panni backend-la connect pannanum.
  (Frontend Settings-layum sondha Gemini key podura option irukku.)
- Chat, goals, ideas, notes, memory, language, theme ellame browser
  `localStorage`-la save aagum.
- Update panna: files-a maathi, Render/Vercel-la marupadiyum deploy
  pannunga (repo connect pannirundha push panna podhum). Links adhe dhaan.

## Firebase option (pazhaya vazhi)

Google Firebase Hosting venumna: `public/` folder + `firebase.json` ready.
Firebase project create panni (free Spark plan), `npm i -g firebase-tools`,
`firebase login`, `firebase use --add`, `firebase deploy --only hosting` —
link `https://YOUR-PROJECT-ID.web.app` varum.
