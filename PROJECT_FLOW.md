# SMS Spam Detector App — Poora Project Flow

Ye document batata hai ki app kya karti hai, flow kaise chalta hai, aur kaun-kaun si screens (tabs) aur files bani hui hain.

---

## 1. Project Overview

| Item | Detail |
|---|---|
| App ka naam | `smsSpamapp` (package: `smsspamapp`) |
| Android package | `com.adasum.smsSpamapp` |
| Type | Mobile app (React Native + Expo) |
| Language | TypeScript / TSX |
| Router | `expo-router` (file-based routing) |
| Backend | Python + Flask + Deep Learning model, **Render** server par hosted |
| Backend URL | `https://smsspam-a9ln.onrender.com/predict` |
| Platform | Mainly **Android** (real-time SMS listening sirf Android par chalti hai) |

**Kaam:** Phone par aane wale SMS ko real-time padhna → backend ko bhejna → backend batata hai `spam` ya `ham` (not spam) → spam ho to list me dikhana. Saath me manual check ki facility bhi hai.

---

## 2. High-Level Architecture

```
┌─────────────────────────────┐          HTTPS POST /predict          ┌──────────────────────────────┐
│   Mobile App (Expo / RN)    │  ─────────────────────────────────▶   │  Backend (Render server)     │
│                             │       { "message": "<sms text>" }     │  Python + Flask              │
│  - SMS Listener (Android)   │                                       │  Deep Learning spam model    │
│  - Manual check input       │  ◀─────────────────────────────────   │                              │
│  - Spam / All SMS lists     │       { "prediction": "spam"|"ham" }  └──────────────────────────────┘
└─────────────────────────────┘
```

---

## 3. App ka Poora Flow (Step by Step)

### A. App start
1. `expo-router/entry` se app start hoti hai → [app/_layout.tsx](app/_layout.tsx) (Root Layout).
2. Root Layout:
   - `SpaceMono` font load karta hai, tab tak splash screen roke rakhta hai (`SplashScreen.preventAutoHideAsync`).
   - Light/Dark theme set karta hai (`useColorScheme`).
   - Ek `Stack` banata hai jisme `(tabs)`, `+not-found`, `Explore` screens register hain.
3. Phir [app/(tabs)/_layout.tsx](app/(tabs)/_layout.tsx) load hota hai.

### B. Welcome Screen
- `(tabs)/_layout.tsx` me pehle ek **Welcome page** dikhta hai ("Welcome to the SMS Spam Detector!").
- **"Start Exploring"** button dabane par state `showTabs = true` hoti hai aur **Bottom Tabs** dikhne lagte hain.

### C. Bottom Tabs (3 tabs)
| Tab | File | Icon | Kaam |
|---|---|---|---|
| **Home** | [app/(tabs)/index.tsx](app/(tabs)/index.tsx) | house | Intro + 3 steps + CTA button |
| **Explore** | [app/(tabs)/explore.tsx](app/(tabs)/explore.tsx) | paperplane | App ki information / how-it-works |
| **Spam** | [app/(tabs)/spam.tsx](app/(tabs)/spam.tsx) | shield-alert | **Asli kaam** — real-time SMS detection + manual check |

### D. Spam Tab ka Core Flow (sabse important)

```
App open (Spam tab)
   │
   ▼
Android SMS permission maangna  (RECEIVE_SMS + READ_SMS)
   │
   ├── Deny  → Alert "Permission denied" → ruk jao
   │
   └── Allow → SmsListener.addListener() start
                    │
                    ▼
          Naya SMS aaya (real-time)
                    │
                    ├─▶ "All Received SMS" list me top par add
                    │
                    └─▶ checkSpam(body)
                              │
                              ▼
              axios.post(backend /predict, { message })
                              │
                              ▼
                 response.data.prediction
                      │               │
                   "spam"           "ham"
                      │               │
        "Spam Messages" list      kuch nahi
        me top par add
```

**Manual check flow:**
1. User `TextInput` me message type/paste karta hai.
2. **Predict** button → `checkSpam(message, true)`.
3. Empty ho to alert: "Message cannot be empty".
4. Backend se result aata hai → `manualResult` set hota hai.
5. Result **red** (spam) ya **green** (not spam) box me dikhta hai: `This message is: <result>`.
6. Agar manual message spam nikla to wo bhi Spam list me add hota hai.

**Error handling:** backend na mile to alert: *"Could not connect to the spam classifier backend."*

---

## 4. Spam Screen — State aur Functions

[app/(tabs)/spam.tsx](app/(tabs)/spam.tsx)

| State | Kaam |
|---|---|
| `smsList` | Sab received SMS ki list |
| `spamList` | Sirf spam detect hue messages |
| `manualMessage` | Manual input ka text |
| `manualResult` | Manual check ka result (`spam` / `ham`) |

| Function | Kaam |
|---|---|
| `requestSMSPermission()` | Android runtime permission maangta hai, grant hone par listener start |
| `startListening()` | `react-native-android-sms-listener` se naye SMS sunta hai |
| `checkSpam(message, isManual)` | Backend ko call karke prediction leta hai, lists update karta hai |

**Spam screen ke UI sections:** Title → All Received SMS → 🚫 Spam Messages → 📝 Check Manually (input + Predict button + result).

> File ke upar (line 1–178) purana version **commented-out** hai (`react-native-sms-retriever` wala). Active code line 180 se shuru hota hai.

---

## 5. Home aur Explore Tabs

**Home** ([index.tsx](app/(tabs)/index.tsx)):
- Header image `emailspam.webp` (parallax), welcome title + `HelloWave` animation.
- Intro text, **Step 1: Input SMS**, **Step 2: Analyze Spam**, **Step 3: View Results**.
- CTA button "Check SMS for Spam" → `navigation.navigate('explore')`.

**Explore** ([explore.tsx](app/(tabs)/explore.tsx)):
- Header image `image.png`, app ke baare me detail text (Flask backend, ML model, dark/light mode, parallax).
- 3 `Collapsible` sections: *How it works*, *How to use the app*, *Learn more* (GitHub link: `adarshsuman-0707/smsSpam`).

---

## 6. Folder / File Structure

```
smsAppChecker/
├── app/                         ← Screens (expo-router)
│   ├── _layout.tsx              ← Root layout (fonts, theme, Stack)
│   ├── +not-found.tsx           ← 404 screen
│   └── (tabs)/
│       ├── _layout.tsx          ← Welcome page + Bottom Tabs
│       ├── index.tsx            ← Home tab
│       ├── explore.tsx          ← Explore tab
│       └── spam.tsx             ← Spam detection tab (main logic)
├── components/                  ← Reusable UI
│   ├── Collapsible.tsx          ← Expand/collapse section
│   ├── ExternalLink.tsx         ← Browser me link kholta hai
│   ├── HapticTab.tsx            ← Tab press par vibration (iOS)
│   ├── HelloWave.tsx            ← Waving hand animation
│   ├── ParallaxScrollView.tsx   ← Parallax header scroll view
│   ├── ThemedText.tsx           ← Theme-aware text
│   ├── ThemedView.tsx           ← Theme-aware view
│   ├── ui/
│   │   ├── IconSymbol.tsx / .ios.tsx          ← Icons (cross-platform / iOS SF Symbols)
│   │   └── TabBarBackground.tsx / .ios.tsx    ← Tab bar background (blur on iOS)
│   └── __tests__/ThemedText-test.tsx          ← Jest snapshot test
├── constants/Colors.ts          ← Light/Dark colors
├── hooks/
│   ├── useColorScheme.ts / .web.ts   ← Device theme detect
│   └── useThemeColor.ts              ← Theme ke hisaab se color
├── assets/
│   ├── fonts/SpaceMono-Regular.ttf
│   └── images/                  ← icon, splash, emailspam.webp, image.png, etc.
├── scripts/reset-project.js     ← Starter code reset script
├── app.json                     ← Expo config (name, permissions, plugins)
├── eas.json                     ← EAS build profiles
├── package.json                 ← Dependencies & scripts
├── tsconfig.json                ← TypeScript config
└── README.md
```

---

## 7. Permissions (app.json)

Android permissions: `RECEIVE_SMS`, `READ_SMS`, `SMS_RECEIVE`, `SMS_READ`.
Runtime par app `RECEIVE_SMS` aur `READ_SMS` maangti hai.

---

## 8. Important Libraries

| Library | Kaam |
|---|---|
| `expo`, `expo-router` | App framework + file-based navigation |
| `@react-navigation/*` | Tabs, theme |
| `react-native-android-sms-listener` | Real-time incoming SMS sunna |
| `axios` | Backend API call |
| `react-native-reanimated` | Animations (wave, parallax) |
| `expo-haptics`, `expo-blur`, `expo-symbols` | Haptics, blur tab bar, icons |
| `expo-dev-client` | Custom development build (native SMS module ke liye zaroori) |
| `react-native-sms-retriever`, `react-native-push-notification` | Installed hain, abhi active use nahi |

---

## 9. Backend API Contract

**Request**
```http
POST https://smsspam-a9ln.onrender.com/predict
Content-Type: application/json

{ "message": "Congratulations! You won a free prize..." }
```
**Response**
```json
{ "prediction": "spam" }     // ya "ham"
```
> Backend code is repo me nahi hai (alag repo/server par hai). Render free tier par server idle hone ke baad pehli request slow ho sakti hai.

---

## 10. App Run / Build kaise kare

```bash
npm install
npx expo start                   # dev server
npx expo run:android             # ya EAS build se APK banao
eas build --profile development --platform android
eas build --profile preview --platform android
```
> **Note:** SMS listener native module hai, isliye **Expo Go me nahi chalega** — development build / APK install karke real Android device par chalana hoga, phir SMS permission allow karni hogi.

EAS profiles ([eas.json](eas.json)): `development` (dev client), `preview` (internal), `production` (auto-increment).

---

## 11. Known Issues / Improvements (code padhte waqt mile)

1. **Alert bug:** Spam message aane par sirf list me add hota hai — README me "alert generate" likha hai, par code me spam aane par koi Alert/notification nahi hai. `react-native-push-notification` install hai, use karke notification add ki ja sakti hai.
2. **Listener cleanup bug:** `subscription` variable component ke andar `let` hai, har render par reset ho jaata hai — isliye unmount par `subscription.remove()` sahi se kaam nahi karega. `useRef` use karna chahiye.
3. **`body` variable:** Render ke andar `let body="s"` aur neeche `show your actual mssg pass` wali debug line hai — hata deni chahiye.
4. **Style typo:** `backgroundColor: 'res'` (container) — invalid color; `'red'` ya koi valid color hona chahiye.
5. **Navigation:** Home ka button `navigate('explore')` karta hai, jabki spam check wali screen `spam` tab hai. Shayad `'spam'` hona chahiye.
6. **Stack me `Explore`:** Root layout me `<Stack.Screen name="Explore" />` hai par aisi route file nahi hai.
7. **Explore text:** Wo "Check Spam button" aur "static images/@2x" wali lines purane template se hain, app ke asli behaviour se match nahi karti.
8. **Persistence nahi:** SMS aur spam lists sirf memory me hain — app band hote hi gayab. AsyncStorage / SQLite se save kar sakte hain.
9. **Existing inbox scan nahi:** Sirf *naye* aane wale SMS check hote hain, purane inbox SMS nahi.
10. **Backend URL hardcoded** hai — `.env`/config me rakhna behtar hoga.
11. **iOS par SMS listening possible nahi** (OS restriction) — sirf Android.

---

## 12. Short Summary

> App open → Welcome → Tabs (Home / Explore / Spam) → Spam tab par SMS permission → naya SMS aate hi backend (Flask + DL model on Render) ko bheja jata hai → `spam`/`ham` result → spam messages alag list me; saath me manual check box se kisi bhi message ko check kar sakte hain.
