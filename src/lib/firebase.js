import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection } from 'firebase/firestore';

// --- Firebase Configuration & Initialization Strategy ---
let firebaseConfig;
try {
    const localConfig = localStorage.getItem('joyhome_firebase_config');
    if (localConfig) {
        firebaseConfig = JSON.parse(localConfig);
    } else {
        // Check if __firebase_config is defined (global injection)
        if (typeof __firebase_config !== 'undefined') {
            firebaseConfig = JSON.parse(__firebase_config);
        } else {
            // Fallback or empty if running locally without injection
            console.warn("Firebase config is not defined.");
            firebaseConfig = {};
        }
    }
} catch (e) {
    // console.error("Firebase Config Error:", e); // Reduce console noise
    firebaseConfig = {};
}

let app, auth, db;
try {
    if (firebaseConfig && firebaseConfig.apiKey) {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
    }
} catch (e) {
    console.error("Firebase Init Error:", e);
}

const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- Helper Functions ---
export const getCollection = (name) => {
    if (!db) throw new Error("Database not initialized");
    return collection(db, 'artifacts', appId, 'public', 'data', name);
};

export { app, auth, db, appId };
