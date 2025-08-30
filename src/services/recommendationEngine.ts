import { PersonalizedRecommendation, UserStats, Quiz, Challenge } from '../types';
import { aiGeneratedQuizzes, aiGeneratedChallenges, sampleAICoachTips } from './sampleData';

export class RecommendationEngine {
  
  // Generate personalized quiz recommendations based on user behavior
  static generateQuizRecommendations(
    userStats: UserStats,
    recentActivity: string[],
    userId: string
  ): PersonalizedRecommendation[] {
    const recommendations: PersonalizedRecommendation[] = [];
    
    // Recommend quizzes based on completed challenges
    if (userStats.challengesCompleted > 5) {
      recommendations.push({
        id: `quiz_rec_${Date.now()}_1`,
        userId,
        type: 'quiz',
        contentId: '3', // Future Dreams & Goals Quiz
        title: 'Future Dreams & Goals Quiz',
        reason: 'You\'ve been crushing challenges! Time to explore your shared future dreams.',
        confidence: 0.85,
        createdAt: new Date(),
        isViewed: false,
      });
    }
    
    // Recommend communication quiz if user has low interaction
    if (userStats.currentStreak < 3) {
      recommendations.push({
        id: `quiz_rec_${Date.now()}_2`,
        userId,
        type: 'quiz',
        contentId: '2', // Deep Compatibility Test
        title: 'Deep Compatibility Test',
        reason: 'Strengthen your connection with deeper conversation topics.',
        confidence: 0.9,
        createdAt: new Date(),
        isViewed: false,
      });
    }
    
    // Recommend fun quiz for active users
    if (userStats.quizzesPlayed > 3) {
      recommendations.push({
        id: `quiz_rec_${Date.now()}_3`,
        userId,
        type: 'quiz',
        contentId: '4', // Truth or Dare
        title: 'Truth or Dare - Couples Edition',
        reason: 'You love quizzes! Try this fun and revealing challenge.',
        confidence: 0.8,
        createdAt: new Date(),
        isViewed: false,
      });
    }
    
    return recommendations.slice(0, 3); // Return top 3 recommendations
  }
  
  // Generate personalized challenge recommendations
  static generateChallengeRecommendations(
    userStats: UserStats,
    completedChallenges: string[],
    userId: string
  ): PersonalizedRecommendation[] {
    const recommendations: PersonalizedRecommendation[] = [];
    const availableChallenges = aiGeneratedChallenges.filter(
      challenge => !completedChallenges.includes(challenge.id)
    );
    
    // Recommend fitness challenges for new users
    if (userStats.challengesCompleted === 0) {
      const fitnessChallenge = availableChallenges.find(c => c.category === 'fitness');
      if (fitnessChallenge) {
        recommendations.push({
          id: `challenge_rec_${Date.now()}_1`,
          userId,
          type: 'challenge',
          contentId: fitnessChallenge.id,
          title: fitnessChallenge.title,
          reason: 'Start your journey with this beginner-friendly challenge!',
          confidence: 0.9,
          createdAt: new Date(),
          isViewed: false,
        });
      }
    }
    
    // Recommend communication challenges if needed
    if (userStats.currentStreak > 0 && userStats.currentStreak < 5) {
      const commChallenge = availableChallenges.find(c => c.category === 'communication');
      if (commChallenge) {
        recommendations.push({
          id: `challenge_rec_${Date.now()}_2`,
          userId,
          type: 'challenge',
          contentId: commChallenge.id,
          title: commChallenge.title,
          reason: 'Improve your communication skills with this targeted challenge.',
          confidence: 0.85,
          createdAt: new Date(),
          isViewed: false,
        });
      }
    }
    
    // Recommend fun challenges for experienced users
    if (userStats.challengesCompleted >= 5) {
      const funChallenge = availableChallenges.find(c => c.category === 'fun');
      if (funChallenge) {
        recommendations.push({
          id: `challenge_rec_${Date.now()}_3`,
          userId,
          type: 'challenge',
          contentId: funChallenge.id,
          title: funChallenge.title,
          reason: 'You\'re doing great! Here\'s a fun challenge to keep the momentum.',
          confidence: 0.8,
          createdAt: new Date(),
          isViewed: false,
        });
      }
    }
    
    return recommendations.slice(0, 2); // Return top 2 recommendations
  }
  
  // Generate activity recommendations based on mood
  static generateMoodBasedRecommendations(
    mood: string,
    userId: string
  ): PersonalizedRecommendation[] {
    const recommendations: PersonalizedRecommendation[] = [];
    
    switch (mood.toLowerCase()) {
      case 'amazing':
      case 'great':
        recommendations.push({
          id: `mood_rec_${Date.now()}_1`,
          userId,
          type: 'activity',
          contentId: 'celebrate_together',
          title: 'Celebration Activity',
          reason: 'You\'re feeling great! Share this positive energy with your partner.',
          confidence: 0.9,
          createdAt: new Date(),
          isViewed: false,
        });
        break;
        
      case 'okay':
      case 'bad':
        recommendations.push({
          id: `mood_rec_${Date.now()}_2`,
          userId,
          type: 'activity',
          contentId: 'comfort_activity',
          title: 'Comfort & Connection',
          reason: 'Sometimes we all need support. Try a gentle activity together.',
          confidence: 0.95,
          createdAt: new Date(),
          isViewed: false,
        });
        break;
        
      case 'good':
        recommendations.push({
          id: `mood_rec_${Date.now()}_3`,
          userId,
          type: 'quiz',
          contentId: '1', // How Well Do You Know Me
          title: 'How Well Do You Know Me?',
          reason: 'You\'re in a good mood! Perfect time for some fun questions.',
          confidence: 0.8,
          createdAt: new Date(),
          isViewed: false,
        });
        break;
    }
    
    return recommendations;
  }
  
  // Generate conversation starters based on user activity
  static generateConversationStarters(
    userStats: UserStats,
    userId: string
  ): PersonalizedRecommendation[] {
    const starters = [
      'What\'s the best part of your day so far?',
      'If you could have dinner with anyone, who would it be?',
      'What\'s something new you\'d like to try together?',
      'What\'s your favorite memory from this week?',
      'What\'s something you\'re grateful for today?',
      'If we could go anywhere this weekend, where would you want to go?',
      'What\'s something that made you smile recently?',
      'What\'s a goal you\'d like us to work on together?',
    ];
    
    const randomStarter = starters[Math.floor(Math.random() * starters.length)];
    
    return [{
      id: `conversation_rec_${Date.now()}`,
      userId,
      type: 'conversation_starter',
      contentId: 'conversation',
      title: 'Conversation Starter',
      reason: randomStarter,
      confidence: 0.7,
      createdAt: new Date(),
      isViewed: false,
    }];
  }
  
  // Get AI coach recommendations based on user behavior
  static getAICoachRecommendations(
    userStats: UserStats,
    userId: string,
    recentMood?: string
  ): PersonalizedRecommendation[] {
    const recommendations: PersonalizedRecommendation[] = [];
    
    // Filter tips based on current situation
    let relevantTips = sampleAICoachTips;
    
    if (userStats.currentStreak === 0) {
      relevantTips = sampleAICoachTips.filter(tip => 
        tip.triggerCondition === 'streak_break' || tip.category === 'general'
      );
    } else if (userStats.currentStreak > 10) {
      relevantTips = sampleAICoachTips.filter(tip => 
        tip.category === 'romance' || tip.category === 'general'
      );
    }
    
    if (recentMood === 'bad' || recentMood === 'terrible') {
      relevantTips = sampleAICoachTips.filter(tip => 
        tip.category === 'conflict_resolution' || tip.category === 'communication'
      );
    }
    
    // Select best matching tip
    const bestTip = relevantTips.sort((a, b) => b.relevanceScore - a.relevanceScore)[0];
    
    if (bestTip) {
      recommendations.push({
        id: `ai_tip_rec_${Date.now()}`,
        userId,
        type: 'activity',
        contentId: bestTip.id,
        title: bestTip.title,
        reason: bestTip.tip,
        confidence: bestTip.relevanceScore,
        createdAt: new Date(),
        isViewed: false,
      });
    }
    
    return recommendations;
  }
  
  // Main function to generate all personalized recommendations
  static generatePersonalizedRecommendations(
    userId: string,
    userStats: UserStats,
    recentActivity: string[] = [],
    completedChallenges: string[] = [],
    currentMood?: string
  ): PersonalizedRecommendation[] {
    const allRecommendations: PersonalizedRecommendation[] = [];
    
    // Generate different types of recommendations
    allRecommendations.push(
      ...this.generateQuizRecommendations(userStats, recentActivity, userId),
      ...this.generateChallengeRecommendations(userStats, completedChallenges, userId),
      ...this.generateConversationStarters(userStats, userId),
      ...this.getAICoachRecommendations(userStats, userId, currentMood)
    );
    
    // Add mood-based recommendations if mood is available
    if (currentMood) {
      allRecommendations.push(
        ...this.generateMoodBasedRecommendations(currentMood, userId)
      );
    }
    
    // Sort by confidence and return top recommendations
    return allRecommendations
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
  }
  
  // Update recommendation as viewed
  static markRecommendationAsViewed(
    recommendations: PersonalizedRecommendation[],
    recommendationId: string
  ): PersonalizedRecommendation[] {
    return recommendations.map(rec => 
      rec.id === recommendationId 
        ? { ...rec, isViewed: true }
        : rec
    );
  }
}

// Pre-defined activity suggestions for different moods
export const MoodBasedActivities = {
  amazing: [
    'Plan your next adventure together',
    'Share your win with your partner',
    'Take a celebratory photo together',
    'Write down what made today amazing',
  ],
  great: [
    'Express gratitude to your partner',
    'Try a new activity together',
    'Share a positive memory',
    'Give your partner a surprise compliment',
  ],
  good: [
    'Have a meaningful conversation',
    'Take a walk together',
    'Play a quick game',
    'Share something you learned today',
  ],
  okay: [
    'Practice deep breathing together',
    'Share what\'s on your mind',
    'Do a small act of kindness',
    'Listen to calming music together',
  ],
  bad: [
    'Talk about what\'s bothering you',
    'Give each other a hug',
    'Do something comforting together',
    'Practice gentle self-care',
  ],
  terrible: [
    'Lean on each other for support',
    'Take time to process feelings',
    'Do something small and nurturing',
    'Remember that this feeling will pass',
  ],
} as const;