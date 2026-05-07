# ModestWear Admin — Mobile App

Built with **Expo SDK 54** + **React Native 0.81** + **TypeScript**.

A mobile admin app for managing your ModestWear store. Connects to your existing Next.js backend — same APIs, same admin login, no separate database.

## ✨ Features

### Products
- ➕ **Add products** — name, description, price, stock, category, featured flag
- ✏️ **Edit products** — tap any product card
- 🔍 **Search** through your catalog
- 🖼️ **Images** — pick from gallery (uploads to Cloudinary) **or** paste image URLs

### Orders
- 📋 **View all orders** with pull-to-refresh
- 🔘 **Filter** by status (pending, processing, shipped, delivered, cancelled)
- 👁️ **Order details** with customer info and itemized breakdown
- 🔄 **Update order & payment status** directly from the app
- 📞 **Tap-to-call** customers from order details

### Auth & Infra
- 🔐 **Admin login** using JWT, stored in `expo-secure-store`
- 🔄 **Auto-redirect to login** on 401 errors
- 📱 **Works on iOS and Android** (and web for dev)

## 🛠️ Tech Stack

- **Expo SDK 54** + **Expo Router 6** (file-based navigation)
- **React Native 0.81** + **React 19.1**
- **TypeScript 5.9**
- **Axios** for API calls (typed service layer)
- **expo-image-picker 17** for gallery access
- **expo-secure-store 15** for JWT storage
- **New Architecture enabled** (`newArchEnabled: true`)

---

## 🚀 Setup

### Prerequisites

- **Node.js 20.x or higher** (required by Expo SDK 54)
- **Expo Go app** for quick testing — note: Expo Go for SDK 54 is the latest as of November 2024
  - [iOS](https://apps.apple.com/app/expo-go/id982107779)
  - [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)
- **Your Next.js backend running** (see backend README)
- For emulators: Android Studio (Android) or Xcode 16+ (iOS)

### 1. Install dependencies

```bash
cd admin-mobile-app
npm install
```

If `npm install` complains about peer dependencies, try:

```bash
npm install --legacy-peer-deps
```

### 2. Configure the API URL

```bash
cp .env.example .env
```

Open `.env` and set `EXPO_PUBLIC_API_URL` to point to your running backend.

| Environment | URL |
|---|---|
| Android emulator | `http://10.0.2.2:3000/api` |
| iOS simulator | `http://localhost:3000/api` |
| Physical phone (same WiFi) | `http://YOUR_COMPUTER_IP:3000/api` |
| Production | `https://yourstore.com/api` |

To find your computer's LAN IP:
- **macOS/Linux:** `ifconfig | grep "inet "` (look for 192.168.x.x or 10.0.x.x)
- **Windows:** `ipconfig` (look for "IPv4 Address")

> ⚠️ Make sure your backend is reachable from outside `localhost`. Next.js does this by default, but check that your firewall isn't blocking port 3000.

### 3. Start the app

```bash
npm start
```

Then:
- Press **`a`** for Android emulator
- Press **`i`** for iOS simulator
- Or scan the QR code with Expo Go on your phone

### 4. Sign in

Use the same admin credentials configured in your backend's `.env`:

```
admin@store.com  /  admin123
```

(Change these in your **backend's** `.env` — the mobile app just uses them.)

---

## 🏗️ Backend Endpoints Used

The mobile app uses the exact endpoints from your API contract:

| Action | Endpoint | Method |
|---|---|---|
| Login | `/api/admin/login` | POST |
| Logout | `/api/admin/logout` | POST |
| List products | `/api/products` | GET |
| Get product | `/api/products/:id` | GET |
| Create product | `/api/products` | POST |
| Update product | `/api/products/:id` | PUT |
| List orders | `/api/orders` | GET |
| Get order | `/api/orders/:id` | GET |
| Update order status | `/api/orders/:id` | PATCH |
| Upload image | `/api/admin/upload` | POST |

**Authentication:** The web app uses an httpOnly cookie. Mobile clients can't share cookies, so the app sends the JWT as `Authorization: Bearer <token>`. Your backend's `requireAdmin()` already supports both — no backend changes needed.

**Image uploads:** The picker reads the image as base64 and POSTs `{ image: "data:image/jpeg;base64,..." }` to `/api/admin/upload`. The backend returns a Cloudinary URL which is then included in `images[]` when creating/updating a product. If Cloudinary isn't configured, use "Paste image URL" instead.

---

## 📁 Project Structure

```
admin-mobile-app/
├── app/                          # Expo Router 6 pages
│   ├── _layout.tsx               # Root layout + auth guard
│   ├── (auth)/                   # Login screen group
│   │   ├── _layout.tsx
│   │   └── login.tsx
│   ├── (tabs)/                   # Main app (post-login)
│   │   ├── _layout.tsx
│   │   ├── index.tsx             # Products list
│   │   ├── orders.tsx            # Orders list
│   │   └── settings.tsx
│   ├── products/
│   │   ├── new.tsx               # Add product
│   │   └── edit/[id].tsx         # Edit product
│   └── orders/
│       └── [id].tsx              # Order detail + status update
├── src/
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── CategoryPicker.tsx
│   │   ├── ProductForm.tsx
│   │   └── ProductImagePicker.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── lib/
│   │   ├── api.ts                # Axios client
│   │   ├── services.ts           # Typed endpoint wrappers
│   │   ├── storage.ts            # Secure token storage
│   │   └── theme.ts              # Colors, spacing, formatters
│   └── types/
│       └── index.ts              # Shared types
├── assets/                       # App icons (replace before publishing)
├── app.json                      # Expo config (newArchEnabled: true)
├── babel.config.js               # NO reanimated plugin (SDK 54+)
├── package.json
└── .env.example
```

---

## ⚠️ SDK 54-Specific Notes

A few things changed in SDK 54 that this app already handles:

1. **No `react-native-reanimated/plugin` in `babel.config.js`** — adding it back will break the build. SDK 54 uses `react-native-worklets` and configures it automatically via `babel-preset-expo`.

2. **`expo-image-picker` API change** — `MediaTypeOptions.Images` is deprecated. The app uses the new array form: `mediaTypes: ['images']`.

3. **Edge-to-edge enabled by default on Android** — `app.json` has `"edgeToEdgeEnabled": true`. This is now mandatory on Android 16+.

4. **New Architecture enabled** — `newArchEnabled: true` in `app.json`. SDK 54 is the last release that even allows opting out, so we're embracing it.

5. **`@expo/metro-runtime`** is a required peer dependency for Expo Router 6 — it's already in `package.json`.

---

## 🔧 Common Issues

**"Network Error" on login**
- Wrong `EXPO_PUBLIC_API_URL`, backend not running, or firewall blocking the connection
- Test from your phone's browser: open `http://YOUR_IP:3000/api/products` — you should see JSON

**"Image upload failed"**
- Cloudinary isn't configured on your backend
- Either add Cloudinary env vars to your backend's `.env`, or use "Paste image URL"

**Changes to `.env` not taking effect**
- Stop the dev server, run `npx expo start --clear`, and start again

**Token expired / 401 errors**
- The app auto-logs you out on 401. Just sign in again. JWT lasts 7 days by default.

**Babel / Reanimated errors**
- Make sure you DID NOT add `react-native-reanimated/plugin` to `babel.config.js`. SDK 54 handles this automatically.

**Peer dependency warnings during install**
- Try `npm install --legacy-peer-deps` or use `npx expo install` for any new dependencies

---

## 🚢 Building for Production

To build a real APK/IPA you can install:

```bash
# Install EAS CLI once
npm install -g eas-cli
eas login

# Configure (first time only)
eas build:configure

# Build for Android (APK)
eas build --platform android --profile preview

# Build for iOS (requires Apple Developer account, Xcode 16+)
eas build --platform ios
```

Make sure your **production** `EXPO_PUBLIC_API_URL` points to your deployed backend before building.

For SDK 54, EAS Build needs **Xcode 26 image** for iOS:

```json
// eas.json
{
  "build": {
    "production": {
      "ios": { "image": "macos-sequoia-15.5-xcode-26.0" }
    }
  }
}
```

---

## 🛣️ Future Ideas

- **Push notifications** when a new order arrives (`expo-notifications` + backend webhook)
- **Order export** to CSV
- **Sales dashboard** with charts
- **Bulk product import** from CSV
- **Delete products** from mobile (currently only the web admin can delete, by design)

---

## 📜 License

MIT — use it however you like.
