// src/utils/storage.ts
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebaseConfig";

// Upload file to Firebase Storage
export const uploadMedia = async (file: any, path: string) => {
  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.log("Upload Media Error:", error);
    throw error;
  }
};