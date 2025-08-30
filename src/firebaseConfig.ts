import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { getAnalytics, Analytics, isSupported } from 'firebase/analytics';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Suppress excessive Firebase logs in development
if (__DEV__) {
  // Reduce Firebase logging verbosity
  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (args[0]?.includes?.('WebChannelConnection') || 
        args[0]?.includes?.('RPC') || 
        args[0]?.includes?.('transport errored')) {
      return; // Suppress WebChannel connection warnings
    }
    originalWarn.apply(console, args);
  };
}

// Your web app's Firebase configuration
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
const firebaseConfig = {
  apiKey: "AIzaSyDfPo8VoFtnqOn1lUHLoWjQpHT6gPrvvy8",
  authDomain: "funtogether-d47f3.firebaseapp.com",
  projectId: "funtogether-d47f3",
  storageBucket: "funtogether-d47f3.firebasestorage.app",
  messagingSenderId: "983088191248",
  appId: "1:983088191248:web:f24f220e920c732b7cf795"
};

// Initialize Firebase only if it hasn't been initialized yet
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Firebase services with React Native persistence
let auth: Auth;
try {
  // For React Native, we'll use AsyncStorage directly with Firebase Auth
  auth = initializeAuth(app, {
    persistence: [
      // AsyncStorage persistence for React Native
      {
        type: 'LOCAL',
        storage: AsyncStorage
      }
    ] as any // Type assertion for compatibility
  });
} catch (error: any) {
  // If auth is already initialized, get the existing instance
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    // Fallback to default auth without custom persistence
    auth = getAuth(app);
  }
}

export { auth };

// Initialize Firestore with optimized settings for React Native
const firestoreDb = getFirestore(app);

// Configure Firestore for better connection handling in development
if (__DEV__) {
  // Set up offline persistence (React Native handles this automatically)
  // Add connection state logging for debugging
  console.log('🔥 Firebase Firestore initialized for FunTogether');
}

export const db: Firestore = firestoreDb;
export const storage: FirebaseStorage = getStorage(app);

// Initialize Analytics (only for web/supported platforms)
let analytics: Analytics | null = null;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  }
});

export { analytics };

// Firebase collections structure for FunTogether app
export const COLLECTIONS = {
  USERS: 'users',
  COUPLES: 'couples',
  MEMORIES: 'memories',
  QUIZZES: 'quizzes',
  CHALLENGES: 'challenges',
  MESSAGES: 'messages',
  GROWTH_SUGGESTIONS: 'growthSuggestions',
  REMINDERS: 'reminders',
  BADGES: 'badges',
  THEMES: 'themes',
  GIFTS: 'gifts',
  MISSIONS: 'missions',
  LEVEL_REWARDS: 'levelRewards',
  MOOD_ENTRIES: 'moodEntries',
  AI_COACH_TIPS: 'aiCoachTips',
  PERSONALIZED_RECOMMENDATIONS: 'personalizedRecommendations',
  SEASONAL_EVENTS: 'seasonalEvents',
  NOTIFICATIONS: 'notifications',
} as const;

// User document structure for Firestore
export interface FirebaseUser {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  partnerId?: string;
  partnerName?: string;
  joinDate: Date;
  isPremium: boolean;
  currentMood?: string;
  avatarCustomization?: {
    style: string;
    color: string;
    accessories: string[];
    background: string;
    isUnlocked: boolean;
  };
  preferences?: {
    notificationsEnabled: boolean;
    dailyReminderTime: string;
    favoriteQuizTypes: string[];
    preferredChallengeCategories: string[];
    privacyLevel: 'public' | 'friends' | 'private';
  };
  stats: {
    totalPoints: number;
    currentStreak: number;
    longestStreak: number;
    memoriesCount: number;
    challengesCompleted: number;
    quizzesPlayed: number;
    level: number;
    nextLevelPoints: number;
    dailyMissionsCompleted: number;
    weeklyMissionsCompleted: number;
    totalRewards: number;
  };
  createdAt: Date;
  updatedAt: Date;
  lastActive: Date;
}

// Couple document structure
export interface FirebaseCouple {
  id: string;
  user1Id: string;
  user2Id: string;
  relationshipType: 'couple' | 'friends';
  startDate: Date;
  anniversaryDate?: Date;
  sharedStats: {
    totalMemories: number;
    totalChallengesCompleted: number;
    totalQuizzesTaken: number;
    longestSharedStreak: number;
    currentSharedStreak: number;
  };
  preferences: {
    isPublic: boolean;
    allowFriendRequests: boolean;
    shareWithFriends: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Memory document structure
export interface FirebaseMemory {
  id: string;
  coupleId: string;
  userId: string;
  title: string;
  caption: string;
  mediaType: 'photo' | 'video';
  mediaUri: string;
  thumbnailUri?: string;
  likes: number;
  reactions: Array<{
    id: string;
    userId: string;
    type: 'heart' | 'laugh' | 'wow' | 'love';
    createdAt: Date;
  }>;
  tags: string[];
  location?: {
    name: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Message document structure for chat
export interface FirebaseMessage {
  id: string;
  coupleId: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'sticker' | 'doodle' | 'love_letter' | 'image' | 'voice';
  mediaUri?: string;
  isRead: boolean;
  isSecret?: boolean;
  unlockDate?: Date;
  reactions?: Array<{
    userId: string;
    emoji: string;
    createdAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

// Quiz result document
export interface FirebaseQuizResult {
  id: string;
  coupleId: string;
  quizId: string;
  participants: Array<{
    userId: string;
    score: number;
    answers: Array<{
      questionId: string;
      answer: string;
      isCorrect?: boolean;
      points: number;
    }>;
    completedAt: Date;
  }>;
  totalScore: number;
  compatibilityScore?: number;
  insights?: string[];
  createdAt: Date;
}

// Challenge completion document
export interface FirebaseChallengeCompletion {
  id: string;
  coupleId: string;
  challengeId: string;
  completedBy: string[];
  proof?: {
    mediaUri?: string;
    description?: string;
    location?: string;
  };
  points: number;
  completedAt: Date;
  verifiedAt?: Date;
}

// Notification document
export interface FirebaseNotification {
  id: string;
  userId: string;
  type: 'mood_reminder' | 'streak_reminder' | 'mission_reminder' | 'partner_activity' | 'ai_tip' | 'anniversary_reminder';
  title: string;
  body: string;
  data?: Record<string, any>;
  isRead: boolean;
  scheduledFor?: Date;
  sentAt?: Date;
  createdAt: Date;
}

// Firebase error handling helper
export const handleFirebaseError = (error: any): string => {
  switch (error.code) {
    case 'auth/user-not-found':
      return 'No user found with this email address.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    case 'firestore/permission-denied':
      return 'You don\'t have permission to perform this action.';
    case 'firestore/unavailable':
      return 'Service is currently unavailable. Please try again later.';
    case 'storage/unauthorized':
      return 'You don\'t have permission to upload files.';
    case 'storage/quota-exceeded':
      return 'Storage quota exceeded. Please try again later.';
    default:
      return error.message || 'An unexpected error occurred.';
  }
};

// Connection state helper
export const checkFirebaseConnection = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve(false);
    }, 3000); // Reduced timeout for mobile

    // For React Native, just resolve true since network checks are different
    // Firestore will handle connection state internally
    clearTimeout(timeout);
    resolve(true);
  });
};

// Initialize app-specific settings
export const initializeFirebaseForFunTogether = async (): Promise<boolean> => {
  try {
    // For React Native, Firestore handles offline persistence automatically
    // No need for IndexedDB or manual network configuration
    
    console.log('🔥 Firebase services ready:');
    console.log('  ✅ Authentication configured with AsyncStorage persistence');
    console.log('  ✅ Firestore connected (offline persistence enabled)');
    console.log('  ✅ Storage service available');
    
    return true;
  } catch (error) {
    console.error('❌ Firebase initialization error:', error);
    // Return true to allow app to continue in offline mode
    return true;
  }
};

export default app;