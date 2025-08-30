// src/utils/chat.ts
import { collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../firebaseConfig";

// Error handler for chat operations
const handleChatError = (error: any, operation: string) => {
  console.warn(`💬 Chat ${operation}:`, error.message || error);
  if (__DEV__) {
    console.log('📵 Chat will continue in offline mode for this operation');
  }
};

// Send message
export const sendMessage = async (chatId: string, message: any) => {
  try {
    const chatRef = collection(db, "chats", chatId, "messages");
    await addDoc(chatRef, {
      ...message,
      timestamp: new Date(),
    });
  } catch (error) {
    handleChatError(error, 'sendMessage');
    throw error; // Re-throw for user feedback
  }
};

// Listen for chat messages in real-time
export const listenChatMessages = (chatId: string, callback: (messages: any[]) => void) => {
  try {
    const chatRef = collection(db, "chats", chatId, "messages");
    const q = query(chatRef, orderBy("timestamp", "asc"));
    return onSnapshot(q, (snapshot) => {
      const messages: any[] = [];
      snapshot.forEach((doc) => messages.push({ id: doc.id, ...doc.data() }));
      callback(messages);
    }, (error) => {
      handleChatError(error, 'listenChatMessages');
      // Call callback with empty array to continue app functionality
      callback([]);
    });
  } catch (error) {
    handleChatError(error, 'listenChatMessages setup');
    // Return a no-op function if listener setup fails
    return () => {};
  }
};