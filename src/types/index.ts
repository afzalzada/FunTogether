export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  partnerId?: string;
  partnerName?: string;
  joinDate: Date;
  isPremium: boolean;
  currentMood?: string;
  avatarCustomization?: AvatarCustomization;
  preferences?: UserPreferences;
}

export interface UserStats {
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
}

export interface Memory {
  id: string;
  userId: string;
  title: string;
  caption: string;
  mediaType: 'photo' | 'video';
  mediaUri: string;
  createdAt: Date;
  likes: number;
  reactions: Reaction[];
  tags: string[];
}

export interface Reaction {
  id: string;
  userId: string;
  type: 'heart' | 'laugh' | 'wow' | 'love';
  createdAt: Date;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  type: 'know_me' | 'compatibility' | 'trivia' | 'truth_dare';
  questions: Question[];
  totalQuestions: number;
  estimatedTime: number;
  isPremium: boolean;
}

export interface Question {
  id: string;
  text: string;
  type: 'multiple_choice' | 'true_false' | 'open_ended';
  options?: string[];
  correctAnswer?: string;
  points: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: 'fitness' | 'communication' | 'fun' | 'learning';
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  duration: 'daily' | 'weekly' | 'monthly';
  requirements: string[];
  isCompleted: boolean;
  completedAt?: Date;
  isPremium: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  type: 'anniversary' | 'birthday' | 'date' | 'custom';
  date: Date;
  isRecurring: boolean;
  recurringType?: 'yearly' | 'monthly' | 'weekly';
  isActive: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'memories' | 'quizzes' | 'challenges' | 'streaks' | 'social';
  requirement: string;
  isUnlocked: boolean;
  unlockedAt?: Date;
}

export interface Theme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
  };
  isUnlocked: boolean;
  isPremium: boolean;
}

export interface Gift {
  id: string;
  name: string;
  description: string;
  icon: string;
  price: number;
  category: 'flowers' | 'cards' | 'decorations' | 'animations';
  isPremium: boolean;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}

export type RootStackParamList = {
  Login: undefined;
  SignUp: undefined;
  Main: undefined;
  QuizDetail: { quizId: string };
  MemoryDetail: { memoryId: string };
  ChallengeDetail: { challengeId: string };
  Settings: undefined;
  Premium: undefined;
};

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'sticker' | 'doodle' | 'love_letter' | 'image';
  timestamp: Date;
  isRead: boolean;
  isSecret?: boolean;
  unlockDate?: Date;
}

export interface GrowthSuggestion {
  id: string;
  fromUserId: string;
  toUserId: string;
  category: 'health' | 'communication' | 'habits' | 'skills' | 'mindset' | 'relationship';
  title: string;
  description: string;
  suggestion: string;
  priority: 'low' | 'medium' | 'high';
  isAnonymous: boolean;
  createdAt: Date;
  status: 'pending' | 'acknowledged' | 'working_on' | 'completed' | 'dismissed';
  response?: string;
  progress?: number;
}

export interface Sticker {
  id: string;
  name: string;
  emoji: string;
  category: 'love' | 'funny' | 'cute' | 'celebration';
  isPremium: boolean;
}

export type TabParamList = {
  Home: undefined;
  Memories: undefined;
  Games: undefined;
  Challenges: undefined;
  Growth: undefined;
};

// New Enhanced Features Types
export interface DailyMission {
  id: string;
  title: string;
  description: string;
  type: 'send_message' | 'complete_challenge' | 'add_memory' | 'play_quiz' | 'mood_track';
  points: number;
  isCompleted: boolean;
  completedAt?: Date;
  expiresAt: Date;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface WeeklyMission {
  id: string;
  title: string;
  description: string;
  type: 'weekly_streak' | 'complete_multiple_challenges' | 'social_interaction' | 'growth_activity';
  points: number;
  progress: number;
  maxProgress: number;
  isCompleted: boolean;
  completedAt?: Date;
  expiresAt: Date;
}

export interface LevelReward {
  id: string;
  level: number;
  type: 'sticker_pack' | 'theme' | 'avatar_item' | 'feature_unlock' | 'premium_trial';
  name: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt?: Date;
}

export interface AvatarCustomization {
  style: 'classic' | 'modern' | 'cute' | 'elegant';
  color: string;
  accessories: string[];
  background: string;
  isUnlocked: boolean;
}

export interface UserPreferences {
  notificationsEnabled: boolean;
  dailyReminderTime: string;
  favoriteQuizTypes: string[];
  preferredChallengeCategories: string[];
  privacyLevel: 'public' | 'friends' | 'private';
}

export interface MoodEntry {
  id: string;
  userId: string;
  mood: 'amazing' | 'great' | 'good' | 'okay' | 'bad' | 'terrible';
  note?: string;
  date: Date;
  suggestedActivities?: string[];
}

export interface AICoachTip {
  id: string;
  category: 'communication' | 'conflict_resolution' | 'romance' | 'friendship' | 'general';
  title: string;
  tip: string;
  triggerCondition: string;
  isPersonalized: boolean;
  relevanceScore: number;
}

export interface PersonalizedRecommendation {
  id: string;
  userId: string;
  type: 'quiz' | 'challenge' | 'activity' | 'conversation_starter';
  contentId: string;
  title: string;
  reason: string;
  confidence: number;
  createdAt: Date;
  isViewed: boolean;
}

export interface SeasonalEvent {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  theme: string;
  specialChallenges: string[];
  rewards: LevelReward[];
  isActive: boolean;
}

export interface NotificationSchedule {
  id: string;
  type: 'daily_mission' | 'streak_reminder' | 'partner_activity' | 'mood_check' | 'anniversary';
  title: string;
  body: string;
  scheduledTime: Date;
  isRecurring: boolean;
  isEnabled: boolean;
}