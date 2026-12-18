import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// הדבק כאן את הנתונים מה-Firebase Console שלך
const firebaseConfig = {
 apiKey: "AIzaSyBS1MN05taBAGBvgSFzychS3zmZIq7H3mI",
  authDomain: "mydashboard-bc49c.firebaseapp.com",
  projectId: "mydashboard-bc49c",
  storageBucket: "mydashboard-bc49c.firebasestorage.app",
  messagingSenderId: "109262555016",
  appId: "1:109262555016:web:f410332eb94cda75ae9c3d",
  measurementId: "G-4DJTDGNL2S"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);