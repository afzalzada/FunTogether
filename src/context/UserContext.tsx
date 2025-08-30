import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserStats, Memory, Challenge, Badge, Quiz } from '../types';
import { auth } from '../firebaseConfig';
import { User as FirebaseUser } from 'firebase/auth';

interface UserContextType {
  user: User | null;
  currentUser: FirebaseUser | null;  // Firebase auth user
  loading: boolean;                   // Auth loading state
  userStats: UserStats;
  memories: Memory[];
  challenges: Challenge[];
  badges: Badge[];
  completedQuizzes: string[];
  updateUser: (user: User) => void;
  updateStats: (stats: Partial<UserStats>) => void;
  addMemory: (memory: Memory) => void;
  completeChallenge: (challengeId: string) => void;
  unlockBadge: (badgeId: string) => void;
  addQuizResult: (quizId: string, score: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const initialStats: UserStats = {
  totalPoints: 0,
  currentStreak: 0,
  longestStreak: 0,
  memoriesCount: 0,
  challengesCompleted: 0,
  quizzesPlayed: 0,
  level: 1,
  nextLevelPoints: 100,
  dailyMissionsCompleted: 0,
  weeklyMissionsCompleted: 0,
  totalRewards: 0,
};

const defaultUser: User = {
  id: '1',
  name: 'Alex',
  email: 'alex@example.com',
  partnerId: '2',
  partnerName: 'Jordan',
  joinDate: new Date(),
  isPremium: false,
};

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState<UserStats>(initialStats);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [completedQuizzes, setCompletedQuizzes] = useState<string[]>([]);

  // Firebase auth state listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      setCurrentUser(firebaseUser);
      setLoading(false);
      
      if (firebaseUser) {
        // Update local user state with Firebase user data
        const localUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          email: firebaseUser.email || '',
          joinDate: new Date(),
          isPremium: false,
          partnerName: 'Partner', // Default partner name, can be updated later
        };
        setUser(localUser);
        // Save the updated user data
        saveUserData(localUser);
      } else {
        setUser(null);
      }
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!loading && currentUser) {
      loadUserData();
    }
  }, [loading, currentUser]);

  const saveUserData = async (userData: User) => {
    try {
      await AsyncStorage.setItem('userData', JSON.stringify(userData));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const loadUserData = async () => {
    try {
      // If we have a Firebase user, prioritize that data
      if (currentUser) {
        const firebaseUser: User = {
          id: currentUser.uid,
          name: currentUser.displayName || currentUser.email?.split('@')[0] || 'User',
          email: currentUser.email || '',
          joinDate: new Date(),
          isPremium: false,
          partnerName: 'Partner', // Default, can be updated
        };
        
        // Check if we have existing partner name from storage
        const storedUserData = await AsyncStorage.getItem('userData');
        if (storedUserData) {
          const existingUser = JSON.parse(storedUserData);
          if (existingUser.partnerName && existingUser.partnerName !== 'Jordan') {
            firebaseUser.partnerName = existingUser.partnerName;
          }
        }
        
        setUser(firebaseUser);
        saveUserData(firebaseUser);
      } else {
        // Fallback to stored data
        const userData = await AsyncStorage.getItem('userData');
        if (userData) {
          setUser(JSON.parse(userData));
        } else {
          setUser(defaultUser);
        }
      }

      // Load other data regardless of user source
      const statsData = await AsyncStorage.getItem('userStats');
      const memoriesData = await AsyncStorage.getItem('memories');
      const challengesData = await AsyncStorage.getItem('challenges');
      const badgesData = await AsyncStorage.getItem('badges');
      const quizzesData = await AsyncStorage.getItem('completedQuizzes');

      if (statsData) {
        setUserStats(JSON.parse(statsData));
      }

      if (memoriesData) {
        setMemories(JSON.parse(memoriesData));
      }

      if (challengesData) {
        setChallenges(JSON.parse(challengesData));
      }

      if (badgesData) {
        setBadges(JSON.parse(badgesData));
      }

      if (quizzesData) {
        setCompletedQuizzes(JSON.parse(quizzesData));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      if (!currentUser) {
        setUser(defaultUser);
      }
    }
  };

  const saveData = async (key: string, data: any) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
    }
  };

  const updateUser = (newUser: User) => {
    setUser(newUser);
    saveData('userData', newUser);
  };

  const updateStats = (newStats: Partial<UserStats>) => {
    const updatedStats = { ...userStats, ...newStats };
    
    // Calculate level based on points
    const level = Math.floor(updatedStats.totalPoints / 100) + 1;
    updatedStats.level = level;
    updatedStats.nextLevelPoints = level * 100;

    setUserStats(updatedStats);
    saveData('userStats', updatedStats);
  };

  const addMemory = (memory: Memory) => {
    const newMemories = [memory, ...memories];
    setMemories(newMemories);
    saveData('memories', newMemories);

    // Update stats
    updateStats({
      memoriesCount: newMemories.length,
      totalPoints: userStats.totalPoints + 10,
    });
  };

  const completeChallenge = (challengeId: string) => {
    const updatedChallenges = challenges.map(challenge =>
      challenge.id === challengeId
        ? { ...challenge, isCompleted: true, completedAt: new Date() }
        : challenge
    );
    setChallenges(updatedChallenges);
    saveData('challenges', updatedChallenges);

    const challenge = challenges.find(c => c.id === challengeId);
    if (challenge) {
      updateStats({
        challengesCompleted: userStats.challengesCompleted + 1,
        totalPoints: userStats.totalPoints + challenge.points,
      });
    }
  };

  const unlockBadge = (badgeId: string) => {
    const updatedBadges = badges.map(badge =>
      badge.id === badgeId
        ? { ...badge, isUnlocked: true, unlockedAt: new Date() }
        : badge
    );
    setBadges(updatedBadges);
    saveData('badges', updatedBadges);
  };

  const addQuizResult = (quizId: string, score: number) => {
    const newCompletedQuizzes = [...completedQuizzes, quizId];
    setCompletedQuizzes(newCompletedQuizzes);
    saveData('completedQuizzes', newCompletedQuizzes);

    updateStats({
      quizzesPlayed: userStats.quizzesPlayed + 1,
      totalPoints: userStats.totalPoints + score,
    });
  };

  const incrementStreak = () => {
    const newStreak = userStats.currentStreak + 1;
    updateStats({
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, userStats.longestStreak),
      totalPoints: userStats.totalPoints + 5,
    });
  };

  const resetStreak = () => {
    updateStats({ currentStreak: 0 });
  };

  const value: UserContextType = {
    user,
    currentUser,
    loading,
    userStats,
    memories,
    challenges,
    badges,
    completedQuizzes,
    updateUser,
    updateStats,
    addMemory,
    completeChallenge,
    unlockBadge,
    addQuizResult,
    incrementStreak,
    resetStreak,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = (): UserContextType => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};