// src/utils/db.ts
import { doc, setDoc, getDoc, collection, addDoc, query, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";

// Error handler for Firestore operations
const handleFirestoreError = (error: any, operation: string) => {
  console.warn(`📛 Firestore ${operation}:`, error.message || error);
  // Don't throw errors in development - allow app to continue
  if (__DEV__) {
    console.log('📵 App will continue in offline mode for this operation');
  }
};

// Create/update user profile
export const setUserProfile = async (uid: string, profile: any) => {
  try {
    await setDoc(doc(db, "users", uid), profile);
  } catch (error) {
    handleFirestoreError(error, 'setUserProfile');
    throw error; // Re-throw for user feedback
  }
};

// Get user profile
export const getUserProfile = async (uid: string) => {
  try {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) return docSnap.data();
    else return null;
  } catch (error) {
    handleFirestoreError(error, 'getUserProfile');
    return null; // Return null instead of throwing
  }
};

// Add a memory
export const addMemory = async (uid: string, memory: any) => {
  try {
    const memRef = collection(db, "users", uid, "memories");
    const docRef = await addDoc(memRef, memory);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, 'addMemory');
    throw error; // Re-throw for user feedback
  }
};

// Listen to realtime memory updates
export const listenMemories = (uid: string, callback: (memories: any[]) => void) => {
  try {
    const memRef = collection(db, "users", uid, "memories");
    const q = query(memRef);
    return onSnapshot(q, (snapshot) => {
      const memories: any[] = [];
      snapshot.forEach((doc) => memories.push({ id: doc.id, ...doc.data() }));
      callback(memories);
    }, (error) => {
      handleFirestoreError(error, 'listenMemories');
      // Call callback with empty array to continue app functionality
      callback([]);
    });
  } catch (error) {
    handleFirestoreError(error, 'listenMemories setup');
    // Return a no-op function if listener setup fails
    return () => {};
  }
};