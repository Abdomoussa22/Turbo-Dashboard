import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "demo",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "demo",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "demo",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "demo",
};

export const app = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// --- Emulator switch ---
const useEmulators = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true";

if (useEmulators) {
  // مهم: منع إعادة الربط في Hot Reload
  if (!globalThis.__FIREBASE_EMU_CONNECTED__) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099");
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectStorageEmulator(storage, "127.0.0.1", 9199);

    globalThis.__FIREBASE_EMU_CONNECTED__ = true;
  }
}
// إخفاء بانر Firebase Emulator
if (typeof window !== "undefined") {
  const hide = () => {
    const banner = document.querySelector(".firebase-emulator-warning");
    if (banner) banner.remove();
  };

  // نحاول نشيله فورًا + بعد ثانية (لأن Firebase بيحقنه متأخر)
  hide();
  setTimeout(hide, 1000);
  setTimeout(hide, 3000);
}
// re sign in when close browser
if (typeof window !== "undefined") {
  setPersistence(auth, browserSessionPersistence).catch(() => {});
}
