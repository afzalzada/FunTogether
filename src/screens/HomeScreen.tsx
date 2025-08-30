import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { ProgressBar } from '../components/ProgressBar';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { sampleAICoachTips, sampleSeasonalEvents } from '../services/sampleData';
import { RecommendationEngine } from '../services/recommendationEngine';
import { NotificationService } from '../services/notificationService';
import { PersonalizedRecommendation, SeasonalEvent } from '../types';

const HomeScreen: React.FC = () => {
  const { user, userStats, incrementStreak } = useUser();
  const navigation = useNavigation();
  const [currentMood, setCurrentMood] = useState<string | null>(null);
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [personalizedRecs, setPersonalizedRecs] = useState<PersonalizedRecommendation[]>([]);
  
  // Get active seasonal events
  const activeSeasonalEvents = sampleSeasonalEvents.filter(event => {
    const now = new Date();
    return event.isActive && now >= event.startDate && now <= event.endDate;
  });

  // Initialize recommendations and notifications
  useEffect(() => {
    // Generate initial personalized recommendations
    const initialRecs = RecommendationEngine.generatePersonalizedRecommendations(
      user?.id || '1',
      userStats,
      [],
      []
    );
    setPersonalizedRecs(initialRecs);

    // Initialize notification permissions and schedule reminders
    const initializeNotifications = async () => {
      const hasPermission = await NotificationService.requestPermissions();
      if (hasPermission) {
        // Schedule daily reminders
        await NotificationService.scheduleDailyMoodReminder(9, 0);
        await NotificationService.scheduleStreakReminder(20, 0);
        await NotificationService.scheduleMissionReminder();
        await NotificationService.scheduleWeeklyChallengeReminder();
      }
    };

    initializeNotifications();
  }, [user?.id, userStats.level, userStats.totalPoints]);

  const handleAddMemory = () => {
    navigation.navigate('Memories' as never);
  };

  const handlePlayQuiz = () => {
    navigation.navigate('Games' as never);
  };

  const handleSendGift = () => {
    Alert.alert(
      'Send Gift 🎁',
      'Choose a gift for your partner:',
      [
        {
          text: 'Virtual Flowers 🌹',
          onPress: () => Alert.alert('Gift Sent!', 'Beautiful flowers sent to your partner! 💕')
        },
        {
          text: 'Love Letter 💌',
          onPress: () => navigation.navigate('Chat' as never)
        },
        {
          text: 'Digital Hug 🤗',
          onPress: () => Alert.alert('Gift Sent!', 'Warm hug sent to your partner! 🤗💕')
        },
        {
          text: 'Custom Message 💬',
          onPress: () => navigation.navigate('Chat' as never)
        },
        {
          text: 'Cancel',
          style: 'cancel'
        }
      ]
    );
  };

  const handleViewChallenges = () => {
    navigation.navigate('Challenges' as never);
  };

  const handleGrowthTogether = () => {
    navigation.navigate('Growth' as never);
  };

  const handleMoodSelect = (mood: string) => {
    setCurrentMood(mood);
    setShowMoodPicker(false);
    
    // Generate personalized recommendations based on mood
    const newRecs = RecommendationEngine.generatePersonalizedRecommendations(
      user?.id || '1',
      userStats,
      [],
      [],
      mood
    );
    setPersonalizedRecs(newRecs);
    
    // Send AI tip notification based on mood
    if (mood === 'bad' || mood === 'terrible') {
      NotificationService.scheduleAITipNotification(
        'Relationship Support',
        'emotional support'
      );
    }
    
    Alert.alert('Mood Recorded! 💝', `Thanks for sharing that you're feeling ${mood}. Your partner will love knowing how you're doing!`);
  };

  const moodOptions = [
    { id: 'amazing', emoji: '🤩', label: 'Amazing', color: '#FF6B9D' },
    { id: 'great', emoji: '😊', label: 'Great', color: '#4ECDC4' },
    { id: 'good', emoji: '😌', label: 'Good', color: '#45B7D1' },
    { id: 'okay', emoji: '😐', label: 'Okay', color: '#96CEB4' },
    { id: 'bad', emoji: '😔', label: 'Not Great', color: '#FFEAA7' },
    { id: 'terrible', emoji: '😢', label: 'Struggling', color: '#DDA0DD' },
  ];

  const aiTips = sampleAICoachTips;
  const currentTip = aiTips[currentTipIndex];

  const handleNextTip = () => {
    setCurrentTipIndex((prev) => (prev + 1) % aiTips.length);
    
    // Send notification about the new tip
    const newTip = aiTips[(currentTipIndex + 1) % aiTips.length];
    NotificationService.scheduleAITipNotification(
      newTip.title,
      newTip.category.replace('_', ' ')
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'communication': return 'chatbubbles';
      case 'romance': return 'heart';
      case 'conflict_resolution': return 'people';
      case 'friendship': return 'happy';
      case 'general': return 'bulb';
      default: return 'information-circle';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'communication': return colors.primary[500];
      case 'romance': return colors.error;
      case 'conflict_resolution': return colors.warning;
      case 'friendship': return colors.success;
      case 'general': return colors.secondary[500];
      default: return colors.text.secondary;
    }
  };

  const levelProgress = (userStats.totalPoints % 100) / 100;

  const dailyQuotes = [
    {
      text: "Great things are done by a series of small things brought together.",
      author: "Vincent Van Gogh",
      category: "inspiration"
    },
    {
      text: "Love is not about how many days, but how much you love each other every single day.",
      author: "Anonymous",
      category: "love"
    },
    {
      text: "The best relationships are built on trust, communication, and shared adventures.",
      author: "Maya Angelou",
      category: "relationships"
    },
    {
      text: "Every love story is beautiful, but ours is my favorite.",
      author: "Anonymous",
      category: "love"
    },
    {
      text: "Together is a wonderful place to be.",
      author: "Anonymous",
      category: "togetherness"
    },
    {
      text: "In all the world, there is no heart for me like yours.",
      author: "Maya Angelou",
      category: "love"
    },
  ];

  const todaysQuote = dailyQuotes[new Date().getDate() % dailyQuotes.length];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <Animatable.View animation="fadeInUp" delay={200}>
          <Card style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userStats.currentStreak}</Text>
                <Text style={styles.statLabel}>Day Streak 🔥</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userStats.totalPoints}</Text>
                <Text style={styles.statLabel}>Total Points ⭐</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userStats.level}</Text>
                <Text style={styles.statLabel}>Level 🏆</Text>
              </View>
            </View>
          </Card>
        </Animatable.View>

        {/* Level Progress */}
        <Animatable.View animation="fadeInUp" delay={400}>
          <Card style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Level Progress</Text>
              <Text style={styles.progressPoints}>
                {userStats.totalPoints % 100}/{100} XP
              </Text>
            </View>
            <ProgressBar
              progress={levelProgress}
              showLabel={false}
              animated={true}
              gradient={true}
            />
          </Card>
        </Animatable.View>
      </View>

      {/* Seasonal Events */}
      {activeSeasonalEvents.length > 0 && (
        <Animatable.View animation="fadeInUp" delay={600}>
          <Card style={styles.seasonalCard}>
            <LinearGradient
              colors={activeSeasonalEvents[0].theme === 'romance' ? ['#FFE5F1', '#FF80B0'] : ['#E8F5E8', '#96CEB4']}
              style={styles.seasonalGradient}
            >
              <View style={styles.seasonalHeader}>
                <View>
                  <Text style={styles.seasonalTitle}>{activeSeasonalEvents[0].name} 🎉</Text>
                  <Text style={styles.seasonalDescription}>{activeSeasonalEvents[0].description}</Text>
                </View>
                <View style={styles.seasonalIcon}>
                  <Text style={styles.seasonalEmoji}>{
                    activeSeasonalEvents[0].theme === 'romance' ? '💕' :
                    activeSeasonalEvents[0].theme === 'growth' ? '🌱' : '🎆'
                  }</Text>
                </View>
              </View>
              
              <View style={styles.seasonalProgress}>
                <Text style={styles.seasonalProgressText}>
                  Event ends: {activeSeasonalEvents[0].endDate.toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.seasonalActions}>
                <TouchableOpacity 
                  style={styles.seasonalButton}
                  onPress={() => navigation.navigate('Challenges' as never)}
                >
                  <Text style={styles.seasonalButtonText}>View Challenges</Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.text.white} />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Card>
        </Animatable.View>
      )}
      
      {/* Quick Actions */}
      <Animatable.View animation="fadeInUp" delay={600}>
        <Card style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={handleAddMemory}>
              <LinearGradient
                colors={['#FFE5F1', '#FF80B0']}
                style={styles.actionGradient}
              >
                <Ionicons name="camera" size={32} color={colors.primary[600]} />
              </LinearGradient>
              <Text style={styles.actionText}>Add Memory</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handlePlayQuiz}>
              <LinearGradient
                colors={['#E5F3FF', '#80C4FF']}
                style={styles.actionGradient}
              >
                <Ionicons name="game-controller" size={32} color={colors.secondary[600]} />
              </LinearGradient>
              <Text style={styles.actionText}>Play Quiz</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handleViewChallenges}>
              <LinearGradient
                colors={['#FFF0E5', '#FFB366']}
                style={styles.actionGradient}
              >
                <Ionicons name="trophy" size={32} color={colors.accent[600]} />
              </LinearGradient>
              <Text style={styles.actionText}>Challenges</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={handleSendGift}>
              <LinearGradient
                colors={['#FFF9E5', '#FFD14D']}
                style={styles.actionGradient}
              >
                <Ionicons name="gift" size={32} color={colors.warning} />
              </LinearGradient>
              <Text style={styles.actionText}>Send Gift</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.secondaryActionsContainer}>
            <TouchableOpacity style={styles.secondaryAction} onPress={handleGrowthTogether}>
              <Ionicons name="trending-up" size={20} color={colors.primary[500]} />
              <Text style={styles.secondaryActionText}>Growth Together</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.secondaryAction} onPress={() => navigation.navigate('Challenges' as never)}>
              <Ionicons name="rocket" size={20} color={colors.warning} />
              <Text style={styles.secondaryActionText}>Daily Missions</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.secondaryAction} onPress={() => setShowMoodPicker(true)}>
              <Ionicons name="happy" size={20} color={colors.accent[500]} />
              <Text style={styles.secondaryActionText}>Track Mood</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.secondaryAction} onPress={() => {
              Alert.alert(
                'Set Reminders \ud83d\udd14',
                'Choose what you\'d like to be reminded about:',
                [
                  {
                    text: 'Daily Check-in',
                    onPress: () => {
                      NotificationService.scheduleDailyMoodReminder(20, 0);
                      Alert.alert('Reminder Set!', 'We\'ll remind you to check in with your partner every day at 8 PM \ud83d\udc95');
                    }
                  },
                  {
                    text: 'Weekly Date Night',
                    onPress: () => {
                      Alert.alert('Reminder Set!', 'We\'ll remind you about date night every Friday at 6 PM \ud83c\udf06\ud83d\udc95');
                    }
                  },
                  {
                    text: 'Anniversary',
                    onPress: () => {
                      Alert.alert('Anniversary Reminder', 'Please set your anniversary date in Profile settings first \ud83d\udcc5\ud83d\udc96');
                    }
                  },
                  {
                    text: 'Cancel',
                    style: 'cancel'
                  }
                ]
              );
            }}>
              <Ionicons name="notifications" size={20} color={colors.secondary[500]} />
              <Text style={styles.secondaryActionText}>Reminders</Text>
            </TouchableOpacity>
          </View>
        </Card>
      </Animatable.View>

      {/* Personalized Recommendations */}
      {personalizedRecs.length > 0 && (
        <Animatable.View animation="fadeInUp" delay={850}>
          <Card style={styles.recommendationsCard}>
            <View style={styles.recommendationsHeader}>
              <Text style={styles.sectionTitle}>Recommended for You 🎯</Text>
              <TouchableOpacity 
                onPress={() => {
                  const newRecs = RecommendationEngine.generatePersonalizedRecommendations(
                    user?.id || '1',
                    userStats,
                    [],
                    [],
                    currentMood || undefined
                  );
                  setPersonalizedRecs(newRecs);
                }}
              >
                <Ionicons name="refresh" size={20} color={colors.primary[500]} />
              </TouchableOpacity>
            </View>
            
            {personalizedRecs.slice(0, 2).map((rec, index) => (
              <TouchableOpacity
                key={rec.id}
                style={styles.recommendationItem}
                onPress={() => {
                  const updatedRecs = RecommendationEngine.markRecommendationAsViewed(
                    personalizedRecs,
                    rec.id
                  );
                  setPersonalizedRecs(updatedRecs);
                  
                  if (rec.type === 'quiz') {
                    navigation.navigate('Games' as never);
                  } else if (rec.type === 'challenge') {
                    navigation.navigate('Challenges' as never);
                  } else {
                    Alert.alert(rec.title, rec.reason);
                  }
                }}
              >
                <View style={styles.recIconContainer}>
                  <Ionicons
                    name={
                      rec.type === 'quiz' ? 'game-controller' :
                      rec.type === 'challenge' ? 'trophy' :
                      rec.type === 'conversation_starter' ? 'chatbubbles' :
                      'bulb'
                    }
                    size={20}
                    color={colors.primary[500]}
                  />
                </View>
                
                <View style={styles.recContent}>
                  <Text style={styles.recTitle}>{rec.title}</Text>
                  <Text style={styles.recReason}>
                    {rec.reason.length > 80 ? `${rec.reason.substring(0, 80)}...` : rec.reason}
                  </Text>
                  
                  <View style={styles.recFooter}>
                    <View style={styles.confidenceScore}>
                      <Ionicons name="star" size={12} color={colors.accent[500]} />
                      <Text style={styles.confidenceText}>
                        {Math.round(rec.confidence * 100)}% match
                      </Text>
                    </View>
                    
                    <Text style={styles.recType}>{rec.type.replace('_', ' ').toUpperCase()}</Text>
                  </View>
                </View>
                
                <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
              </TouchableOpacity>
            ))}
          </Card>
        </Animatable.View>
      )}
      
      {/* AI Coach Tips */}
      <Animatable.View animation="fadeInUp" delay={750}>
        <Card style={styles.aiCoachCard}>
          <View style={styles.aiCoachHeader}>
            <View style={styles.aiCoachTitleContainer}>
              <View style={[styles.aiCoachIcon, { backgroundColor: `${getCategoryColor(currentTip.category)}20` }]}>
                <Ionicons 
                  name={getCategoryIcon(currentTip.category) as any} 
                  size={20} 
                  color={getCategoryColor(currentTip.category)} 
                />
              </View>
              <View>
                <Text style={styles.aiCoachTitle}>AI Relationship Coach 🤖</Text>
                <Text style={styles.aiCoachCategory}>{currentTip.category.replace('_', ' ').toUpperCase()}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.nextTipButton} onPress={handleNextTip}>
              <Ionicons name="refresh" size={20} color={colors.primary[500]} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.aiTipContainer}>
            <Text style={styles.aiTipTitle}>{currentTip.title}</Text>
            <Text style={styles.aiTipText}>{currentTip.tip}</Text>
            
            <View style={styles.aiTipFooter}>
              <View style={styles.relevanceScore}>
                <Ionicons name="star" size={14} color={colors.accent[500]} />
                <Text style={styles.relevanceText}>
                  {Math.round(currentTip.relevanceScore * 100)}% match
                </Text>
              </View>
              <TouchableOpacity 
                style={styles.tryItButton}
                onPress={() => Alert.alert('Great Choice!', 'Try this tip and let us know how it goes! 💕')}
              >
                <Text style={styles.tryItText}>Try It!</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      </Animatable.View>

      {/* Daily Quote */}
      <Animatable.View animation="fadeInUp" delay={700}>
        <Card style={styles.quoteCard}>
          <View style={styles.quoteHeader}>
            <View>
              <Text style={styles.quoteTitle}>Today's Quote</Text>
              <Text style={styles.quoteCategory}>{todaysQuote.category.toUpperCase()}</Text>
            </View>
            <TouchableOpacity 
              style={styles.quoteIconContainer}
              onPress={() => Alert.alert('Quote Shared', 'Quote shared with your partner! 💕')}
            >
              <Ionicons name="share" size={20} color={colors.accent[500]} />
            </TouchableOpacity>
          </View>
          <Text style={styles.quoteText}>"{todaysQuote.text}"</Text>
          <Text style={styles.quoteAuthor}>- {todaysQuote.author}</Text>
        </Card>
      </Animatable.View>

      {/* Featured Content */}
      <Animatable.View animation="fadeInUp" delay={900}>
        <Card style={styles.featuredCard}>
          <Text style={styles.sectionTitle}>Featured Today</Text>
          <TouchableOpacity 
            style={styles.featuredItem}
            onPress={() => navigation.navigate('Games' as never)}
          >
            <LinearGradient
              colors={['#E3F2FD', '#BBDEFB']}
              style={styles.featuredGradient}
            >
              <View style={styles.featuredContent}>
                <Ionicons name="game-controller" size={32} color={colors.info} />
                <View style={styles.featuredText}>
                  <Text style={styles.featuredTitle}>New Quiz Available!</Text>
                  <Text style={styles.featuredDescription}>"Deep Questions Challenge" - Deepen your connection</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.info} />
              </View>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.featuredItem}
            onPress={() => navigation.navigate('Challenges' as never)}
          >
            <LinearGradient
              colors={['#FFF0E5', '#FFE0B3']}
              style={styles.featuredGradient}
            >
              <View style={styles.featuredContent}>
                <Ionicons name="trophy" size={32} color={colors.warning} />
                <View style={styles.featuredText}>
                  <Text style={styles.featuredTitle}>Weekly Challenge</Text>
                  <Text style={styles.featuredDescription}>"Creative Collaboration" - Create art together</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.warning} />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Card>
      </Animatable.View>

      {/* Today's Challenge */}
      <Animatable.View animation="fadeInUp" delay={800}>
        <Card gradient style={styles.challengeCard}>
          <View style={styles.challengeHeader}>
            <Text style={styles.challengeTitle}>Today's Challenge</Text>
            <Ionicons name="trophy" size={24} color={colors.accent[500]} />
          </View>
          <Text style={styles.challengeDescription}>
            Send a voice message to your partner expressing what you're grateful for today
          </Text>
          <View style={styles.challengeFooter}>
            <Text style={styles.challengePoints}>+25 points</Text>
            <CustomButton
              title="Complete"
              size="sm"
              onPress={() => Alert.alert('Challenge', 'Challenge completed!')}
            />
          </View>
        </Card>
      </Animatable.View>

      {/* Recent Activity */}
      <Animatable.View animation="fadeInUp" delay={1000}>
        <Card style={styles.activityCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => navigation.navigate('Memories' as never)}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primary[500]} />
            </TouchableOpacity>
          </View>
          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Ionicons name="camera" size={20} color={colors.primary[500]} />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>You added a new memory</Text>
              <Text style={styles.activityTime}>2 hours ago</Text>
            </View>
            <Text style={styles.activityPoints}>+10</Text>
          </View>

          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Ionicons name="game-controller" size={20} color={colors.secondary[500]} />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>Quiz completed together</Text>
              <Text style={styles.activityTime}>Yesterday</Text>
            </View>
            <Text style={styles.activityPoints}>+35</Text>
          </View>
          
          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Ionicons name="heart" size={20} color={colors.error} />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>Growth suggestion received</Text>
              <Text style={styles.activityTime}>2 days ago</Text>
            </View>
            <TouchableOpacity 
              style={styles.viewButton}
              onPress={() => navigation.navigate('Growth' as never)}
            >
              <Text style={styles.viewButtonText}>View</Text>
            </TouchableOpacity>
          </View>
        </Card>
      </Animatable.View>

      {/* Streak Maintenance Button */}
      <Animatable.View animation="fadeInUp" delay={1200}>
        <CustomButton
          title="Maintain Streak 🔥"
          onPress={incrementStreak}
          style={styles.streakButton}
          gradient
          icon="flame"
        />
      </Animatable.View>
      
      {/* Mood Picker Modal */}
      <Modal
        visible={showMoodPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMoodPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.moodModal}>
            <View style={styles.moodHeader}>
              <Text style={styles.moodTitle}>How are you feeling today? 💝</Text>
              <TouchableOpacity onPress={() => setShowMoodPicker(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.moodSubtitle}>Your partner will love knowing how you're doing!</Text>
            
            <View style={styles.moodGrid}>
              {moodOptions.map((mood) => (
                <TouchableOpacity
                  key={mood.id}
                  style={[styles.moodOption, { backgroundColor: `${mood.color}20` }]}
                  onPress={() => handleMoodSelect(mood.label)}
                >
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text style={[styles.moodLabel, { color: mood.color }]}>{mood.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {currentMood && (
              <View style={styles.currentMoodContainer}>
                <Text style={styles.currentMoodText}>Current mood: {currentMood}</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  statsContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  statsCard: {
    backgroundColor: colors.background.card,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.primary[500],
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
  },
  progressCard: {
    marginTop: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  progressPoints: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  actionsCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[500],
    fontWeight: '500',
    marginRight: spacing.xs,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  actionGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  actionText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.primary,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 16,
    maxWidth: 70,
    flexWrap: 'wrap',
  },
  secondaryActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: spacing.sm,
  },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    minWidth: '40%',
    marginBottom: spacing.xs,
  },
  secondaryActionText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.primary,
    fontWeight: '500',
    marginLeft: spacing.xs,
    flexShrink: 1,
  },
  quoteCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.background.card,
  },
  quoteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  quoteTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  quoteCategory: {
    fontSize: typography.fontSize.xs,
    color: colors.accent[500],
    fontWeight: '600',
    marginTop: 2,
  },
  quoteIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  quoteAuthor: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'right',
    fontWeight: '500',
  },
  featuredCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  featuredItem: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  featuredGradient: {
    padding: spacing.md,
  },
  featuredContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredText: {
    flex: 1,
    marginLeft: spacing.md,
    marginRight: spacing.sm,
  },
  featuredTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  featuredDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  challengeCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  challengeTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  challengeDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  challengePoints: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.accent[600],
  },
  activityCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    fontWeight: '500',
  },
  activityTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  activityPoints: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.success,
  },
  viewButton: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  viewButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '500',
  },
  streakButton: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodModal: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    margin: spacing.lg,
    width: '90%',
    maxWidth: 400,
  },
  moodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  moodTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
  },
  moodSubtitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moodOption: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  moodLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
  currentMoodContainer: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  currentMoodText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    fontWeight: '500',
  },
  aiCoachCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.background.card,
  },
  aiCoachHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  aiCoachTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiCoachIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  aiCoachTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  aiCoachCategory: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  nextTipButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTipContainer: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  aiTipTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  aiTipText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  aiTipFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  relevanceScore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  relevanceText: {
    fontSize: typography.fontSize.sm,
    color: colors.accent[500],
    fontWeight: '500',
    marginLeft: spacing.xs,
  },
  tryItButton: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  tryItText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    fontWeight: '500',
  },
  recommendationsCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: colors.background.card,
  },
  recommendationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  recommendationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  recIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  recContent: {
    flex: 1,
    marginRight: spacing.sm,
  },
  recTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  recReason: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  recFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  confidenceScore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  confidenceText: {
    fontSize: typography.fontSize.xs,
    color: colors.accent[500],
    fontWeight: '500',
    marginLeft: spacing.xs,
  },
  recType: {
    fontSize: typography.fontSize.xs,
    color: colors.text.light,
    fontWeight: '500',
  },
  seasonalCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  seasonalGradient: {
    padding: spacing.lg,
  },
  seasonalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  seasonalTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  seasonalDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 20,
    maxWidth: '80%',
  },
  seasonalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seasonalEmoji: {
    fontSize: 24,
  },
  seasonalProgress: {
    marginBottom: spacing.md,
  },
  seasonalProgressText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  seasonalActions: {
    alignItems: 'flex-start',
  },
  seasonalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  seasonalButtonText: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    fontWeight: '600',
    marginRight: spacing.sm,
  },
});

export default HomeScreen;