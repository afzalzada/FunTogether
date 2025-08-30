import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { ProgressBar } from '../components/ProgressBar';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { Challenge } from '../types';
import { aiGeneratedChallenges } from '../services/sampleData';

const ChallengesScreen: React.FC = () => {
  const { userStats, completeChallenge, user } = useUser();
  const [selectedTab, setSelectedTab] = useState<'daily' | 'weekly' | 'completed'>('daily');

  const sampleChallenges: Challenge[] = aiGeneratedChallenges;

  const tabs = [
    { id: 'daily', label: 'Daily', icon: 'today' },
    { id: 'weekly', label: 'Weekly', icon: 'calendar' },
    { id: 'completed', label: 'Completed', icon: 'checkmark-circle' },
  ];

  const categories = [
    { id: 'fitness', label: 'Fitness', icon: 'fitness', color: '#059669', bgColor: '#A7F3D0' },
    { id: 'communication', label: 'Communication', icon: 'chatbubbles', color: '#2563EB', bgColor: '#BFDBFE' },
    { id: 'fun', label: 'Fun', icon: 'happy', color: '#7C3AED', bgColor: '#E9D5FF' },
    { id: 'learning', label: 'Learning', icon: 'library', color: '#EA580C', bgColor: '#FED7AA' },
  ];

  const difficulties = {
    easy: { color: colors.success, label: 'Easy' },
    medium: { color: colors.accent[500], label: 'Medium' },
    hard: { color: colors.error, label: 'Hard' },
  };

  const getFilteredChallenges = () => {
    switch (selectedTab) {
      case 'daily':
        return sampleChallenges.filter(c => c.duration === 'daily' && !c.isCompleted);
      case 'weekly':
        return sampleChallenges.filter(c => c.duration === 'weekly' && !c.isCompleted);
      case 'completed':
        return sampleChallenges.filter(c => c.isCompleted);
      default:
        return sampleChallenges;
    }
  };

  const handleCompleteChallenge = (challenge: Challenge) => {
    if (challenge.isPremium && !user?.isPremium) {
      Alert.alert(
        'Premium Feature',
        'This challenge is only available for premium users. Upgrade now!',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => Alert.alert('Upgrade', 'Redirect to premium page') },
        ]
      );
      return;
    }

    Alert.alert(
      'Complete Challenge',
      `Are you sure you want to mark "${challenge.title}" as completed? You'll earn ${challenge.points} points!`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: () => {
            completeChallenge(challenge.id);
            Alert.alert('Success!', `Challenge completed! You earned ${challenge.points} points! 🎉`);
          },
        },
      ]
    );
  };

  const getCategoryIcon = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.icon || 'help-circle';
  };

  const getCategoryColor = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.color || '#2563EB';
  };

  const getCategoryBgColor = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.bgColor || '#BFDBFE';
  };

  const completedChallenges = sampleChallenges.filter(c => c.isCompleted).length;
  const totalChallenges = sampleChallenges.length;
  const completionRate = totalChallenges > 0 ? completedChallenges / totalChallenges : 0;

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <LinearGradient
        colors={colors.gradients.primary}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerStats}>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatNumber}>{userStats.challengesCompleted}</Text>
              <Text style={styles.headerStatLabel}>Completed</Text>
            </View>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatNumber}>{userStats.currentStreak}</Text>
              <Text style={styles.headerStatLabel}>Day Streak</Text>
            </View>
            <View style={styles.headerStatItem}>
              <Text style={styles.headerStatNumber}>{Math.round(completionRate * 100)}%</Text>
              <Text style={styles.headerStatLabel}>Success Rate</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tab,
              selectedTab === tab.id && styles.activeTab,
            ]}
            onPress={() => setSelectedTab(tab.id as any)}
          >
            <Ionicons
              name={tab.icon as any}
              size={20}
              color={selectedTab === tab.id ? colors.text.white : colors.text.secondary}
            />
            <Text
              style={[
                styles.tabText,
                selectedTab === tab.id && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Challenge Categories */}
        {selectedTab !== 'completed' && (
          <Card style={styles.categoriesCard}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <View style={styles.categoriesGrid}>
              {categories.map((category, index) => (
                <Animatable.View
                  key={category.id}
                  animation="fadeInUp"
                  delay={index * 100}
                >
                  <TouchableOpacity style={styles.categoryItem}>
                    <View style={[styles.categoryIcon, { backgroundColor: category.bgColor }]}>
                      <Ionicons
                        name={category.icon as any}
                        size={24}
                        color={category.color}
                      />
                    </View>
                    <Text style={[styles.categoryLabel, { color: category.color }]}>{category.label}</Text>
                  </TouchableOpacity>
                </Animatable.View>
              ))}
            </View>
          </Card>
        )}

        {/* Challenges List */}
        <View style={styles.challengesContainer}>
          <Text style={styles.sectionTitle}>
            {selectedTab === 'completed' ? 'Completed Challenges' : `${selectedTab.charAt(0).toUpperCase() + selectedTab.slice(1)} Challenges`}
          </Text>
          
          {getFilteredChallenges().length === 0 ? (
            <Card style={styles.emptyCard}>
              <View style={styles.emptyState}>
                <Ionicons
                  name="trophy-outline"
                  size={64}
                  color={colors.text.light}
                />
                <Text style={styles.emptyTitle}>
                  {selectedTab === 'completed' ? 'No completed challenges yet' : 'No challenges available'}
                </Text>
                <Text style={styles.emptyDescription}>
                  {selectedTab === 'completed' 
                    ? 'Complete some challenges to see them here!'
                    : 'Check back later for new challenges!'
                  }
                </Text>
              </View>
            </Card>
          ) : (
            getFilteredChallenges().map((challenge, index) => (
              <Animatable.View
                key={challenge.id}
                animation="fadeInUp"
                delay={index * 100}
              >
                <Card style={styles.challengeCard}>
                  <View style={styles.challengeHeader}>
                    <View style={styles.challengeInfo}>
                      <View style={styles.challengeTitleRow}>
                        <Text style={styles.challengeTitle}>{challenge.title}</Text>
                        {challenge.isPremium && (
                          <View style={styles.premiumBadge}>
                            <Ionicons name="star" size={12} color={colors.accent[600]} />
                            <Text style={styles.premiumText}>Premium</Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.challengeDescription}>
                        {challenge.description}
                      </Text>
                    </View>
                    <View style={[styles.categoryBadge, { backgroundColor: getCategoryBgColor(challenge.category) }]}>
                      <Ionicons
                        name={getCategoryIcon(challenge.category) as any}
                        size={20}
                        color={getCategoryColor(challenge.category)}
                      />
                    </View>
                  </View>

                  <View style={styles.challengeMeta}>
                    <View style={styles.metaRow}>
                      <View style={styles.metaItem}>
                        <Ionicons name="trophy" size={16} color={colors.accent[500]} />
                        <Text style={styles.metaText}>{challenge.points} points</Text>
                      </View>
                      <View
                        style={[
                          styles.difficultyBadge,
                          { backgroundColor: `${difficulties[challenge.difficulty].color}20` },
                        ]}
                      >
                        <Text
                          style={[
                            styles.difficultyText,
                            { color: difficulties[challenge.difficulty].color },
                          ]}
                        >
                          {difficulties[challenge.difficulty].label}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.requirementsContainer}>
                    <Text style={styles.requirementsTitle}>Requirements:</Text>
                    {challenge.requirements.map((req, reqIndex) => (
                      <View key={reqIndex} style={styles.requirementItem}>
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={challenge.isCompleted ? colors.success : colors.text.light}
                        />
                        <Text
                          style={[
                            styles.requirementText,
                            challenge.isCompleted && styles.completedRequirement,
                          ]}
                        >
                          {req}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {challenge.isCompleted ? (
                    <View style={styles.completedContainer}>
                      <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                      <Text style={styles.completedText}>
                        Completed {challenge.completedAt && formatDate(challenge.completedAt)}
                      </Text>
                    </View>
                  ) : (
                    <CustomButton
                      title="Complete Challenge"
                      onPress={() => handleCompleteChallenge(challenge)}
                      size="sm"
                      icon="checkmark"
                      style={styles.completeButton}
                    />
                  )}
                </Card>
              </Animatable.View>
            ))
          )}
        </View>

        {/* Weekly Progress */}
        {selectedTab !== 'completed' && (
          <Card style={styles.progressCard}>
            <Text style={styles.sectionTitle}>Weekly Progress</Text>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>
                {completedChallenges} of {totalChallenges} challenges completed
              </Text>
              <Text style={styles.progressPercentage}>
                {Math.round(completionRate * 100)}%
              </Text>
            </View>
            <ProgressBar
              progress={completionRate}
              showLabel={false}
              animated
              gradient
            />
          </Card>
        )}
      </ScrollView>
    </View>
  );
};

const formatDate = (date: Date) => {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays > 0) {
    return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  } else if (diffInHours > 0) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  } else {
    return 'Just now';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  headerGradient: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  headerContent: {
    paddingHorizontal: spacing.lg,
  },
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  headerStatItem: {
    alignItems: 'center',
  },
  headerStatNumber: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text.white,
  },
  headerStatLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    opacity: 0.9,
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  activeTab: {
    backgroundColor: colors.primary[500],
  },
  tabText: {
    marginLeft: spacing.xs,
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  activeTabText: {
    color: colors.text.white,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: spacing.md,
  },
  categoriesCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  categoriesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryItem: {
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  categoryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: '500',
    textAlign: 'center',
  },
  challengesContainer: {
    paddingHorizontal: spacing.lg,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  emptyDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  challengeCard: {
    marginBottom: spacing.md,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  challengeInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  challengeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  challengeTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    marginLeft: spacing.sm,
  },
  premiumText: {
    fontSize: typography.fontSize.xs,
    color: colors.accent[600],
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  challengeDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  categoryBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeMeta: {
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
    fontWeight: '500',
  },
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  difficultyText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  requirementsContainer: {
    marginBottom: spacing.lg,
  },
  requirementsTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  requirementText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.sm,
    flex: 1,
  },
  completedRequirement: {
    color: colors.success,
    textDecorationLine: 'line-through',
  },
  completedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
  },
  completedText: {
    fontSize: typography.fontSize.md,
    color: colors.success,
    fontWeight: '500',
    marginLeft: spacing.sm,
  },
  completeButton: {
    marginTop: spacing.sm,
  },
  progressCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressLabel: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  progressPercentage: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.primary[500],
  },
});

export default ChallengesScreen;