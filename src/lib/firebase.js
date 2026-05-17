import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// 환경 변수(.env.local)에서 안전하게 파이어베이스 설정값 가져오기
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// 중복 초기화 방지 (Next.js 특성상 여러 번 초기화될 수 있음을 대비)
let app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// 데이터베이스(Firestore)와 사진 저장소(Storage) 객체 내보내기
export const db = getFirestore(app);
export const storage = getStorage(app);
