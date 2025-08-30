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
import { DailyMission, WeeklyMission } from '../types';
import { sampleDailyMissions, sampleWeeklyMissions } from '../services/sampleData';

const MissionsScreen: React.FC = () => {
  const { userStats } = useUser();
  const [selectedTab, setSelectedTab] = useState<'daily' | 'weekly'>('daily');
  const [dailyMissions] = useState<DailyMission[]>(sampleDailyMissions);
  const [weeklyMissions] = useState<WeeklyMission[]>(sampleWeeklyMissions);

  const tabs = [
    { id: 'daily', label: 'Daily', icon: 'today' },
    { id: 'weekly', label: 'Weekly', icon: 'calendar' },
  ];

  const handleCompleteMission = (missionId: string, type: 'daily' | 'weekly') => {
    const missionType = type === 'daily' ? 'Daily Mission' : 'Weekly Mission';
    Alert.alert(
      'Mission Complete! 🎉',
      `Congratulations! You've completed a ${missionType}. Keep up the great work!`,
      [{ text: 'Awesome!', style: 'default' }]
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return colors.success;
      case 'medium': return colors.accent[500];
      case 'hard': return colors.error;
      default: return colors.text.secondary;
    }
  };

  const getMissionIcon = (type: string) => {
    switch (type) {
      case 'send_message': return 'chatbubble';
      case 'add_memory': return 'camera';
      case 'play_quiz': return 'game-controller';
      case 'complete_challenge': return 'trophy';
      case 'mood_track': return 'heart';
      case 'weekly_streak': return 'flame';
      case 'complete_multiple_challenges': return 'ribbon';
      case 'social_interaction': return 'people';
      case 'growth_activity': return 'trending-up';
      default: return 'checkmark-circle';
    }
  };

  const formatTimeRemaining = (expiresAt: Date) => {
    const now = new Date();
    const diff = expiresAt.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else if (minutes > 0) {
      return `${minutes}m remaining`;
    } else {
      return 'Expires soon!';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={colors.gradients.primary}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Daily Missions</Text>
          <Text style={styles.headerSubtitle}>Complete missions to earn bonus rewards!</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{userStats.dailyMissionsCompleted || 0}</Text>
              <Text style={styles.statLabel}>Daily Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{userStats.weeklyMissionsCompleted || 0}</Text>
              <Text style={styles.statLabel}>Weekly Completed</Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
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
        {selectedTab === 'daily' ? (
          // Daily Missions
          <>
            <Text style={styles.sectionTitle}>Today's Missions</Text>
            {dailyMissions.map((mission, index) => (
              <Animatable.View
                key={mission.id}
                animation="fadeInUp"
                delay={index * 100}
              >
                <Card style={styles.missionCard}>
                  <View style={styles.missionHeader}>
                    <View style={styles.missionIconContainer}>
                      <Ionicons
                        name={getMissionIcon(mission.type) as any}
                        size={24}
                        color={colors.primary[500]}
                      />
                    </View>
                    <View style={styles.missionInfo}>
                      <Text style={styles.missionTitle}>{mission.title}</Text>
                      <Text style={styles.missionDescription}>{mission.description}</Text>
                      <View style={styles.missionMeta}>
                        <View style={styles.pointsBadge}>
                          <Ionicons name="star" size={12} color={colors.accent[600]} />
                          <Text style={styles.pointsText}>{mission.points} points</Text>
                        </View>
                        <View
                          style={[
                            styles.difficultyBadge,
                            { backgroundColor: `${getDifficultyColor(mission.difficulty)}20` },
                          ]}
                        >
                          <Text
                            style={[
                              styles.difficultyText,
                              { color: getDifficultyColor(mission.difficulty) },
                            ]}
                          >
                            {mission.difficulty}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={styles.missionFooter}>
                    <Text style={styles.timeRemaining}>
                      {formatTimeRemaining(mission.expiresAt)}
                    </Text>
                    {mission.isCompleted ? (
                      <View style={styles.completedBadge}>
                        <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                        <Text style={styles.completedText}>Completed</Text>
                      </View>
                    ) : (
                      <CustomButton
                        title="Complete"
                        size="sm"
                        onPress={() => handleCompleteMission(mission.id, 'daily')}
                        icon="checkmark"
                      />
                    )}
                  </View>
                </Card>
              </Animatable.View>
            ))}
          </>
        ) : (
          // Weekly Missions
          <>
            <Text style={styles.sectionTitle}>This Week's Missions</Text>
            {weeklyMissions.map((mission, index) => (
              <Animatable.View
                key={mission.id}
                animation="fadeInUp"
                delay={index * 100}
              >
                <Card style={styles.missionCard}>
                  <View style={styles.missionHeader}>
                    <View style={styles.missionIconContainer}>
                      <Ionicons
                        name={getMissionIcon(mission.type) as any}
                        size={24}
                        color={colors.secondary[500]}
                      />
                    </View>
                    <View style={styles.missionInfo}>
                      <Text style={styles.missionTitle}>{mission.title}</Text>
                      <Text style={styles.missionDescription}>{mission.description}</Text>
                      <View style={styles.progressContainer}>
                        <Text style={styles.progressLabel}>
                          Progress: {mission.progress}/{mission.maxProgress}
                        </Text>
                        <ProgressBar
                          progress={mission.progress / mission.maxProgress}
                          showLabel={false}
                          animated
                        />
                      </View>
                    </View>
                  </View>

                  <View style={styles.missionFooter}>
                    <View style={styles.weeklyPointsBadge}>
                      <Ionicons name="trophy" size={16} color={colors.accent[600]} />
                      <Text style={styles.weeklyPointsText}>{mission.points} points</Text>
                    </View>
                    {mission.isCompleted ? (
                      <View style={styles.completedBadge}>
                        <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                        <Text style={styles.completedText}>Completed</Text>
                      </View>
                    ) : (
                      <Text style={styles.weeklyTimeRemaining}>
                        {formatTimeRemaining(mission.expiresAt)}
                      </Text>
                    )}
                  </View>
                </Card>
              </Animatable.View>
            ))}
          </>
        )}

        {/* Bonus Rewards Info */}
        <Card gradient style={styles.bonusCard}>
          <View style={styles.bonusHeader}>
            <Ionicons name="gift" size={32} color={colors.accent[500]} />
            <Text style={styles.bonusTitle}>Mission Rewards</Text>
          </View>
          <Text style={styles.bonusDescription}>
            Complete daily missions to earn bonus points and unlock special rewards! 
            Weekly missions offer even bigger rewards for dedicated couples.
          </Text>
          <View style={styles.bonusRewards}>
            <Text style={styles.bonusRewardText}>🎯 Daily Missions: 10-30 bonus points</Text>
            <Text style={styles.bonusRewardText}>🏆 Weekly Missions: 75-150 bonus points</Text>
            <Text style={styles.bonusRewardText}>⭐ Streak Bonuses: 2x multiplier</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text.white,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    opacity: 0.9,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text.white,
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    opacity: 0.8,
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
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginHorizontal: spacing.lg,
  },
  missionCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  missionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  missionInfo: {
    flex: 1,
  },
  missionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  missionDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  missionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    marginRight: spacing.sm,
  },
  pointsText: {
    fontSize: typography.fontSize.xs,
    color: colors.accent[600],
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  difficultyText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  progressContainer: {
    marginTop: spacing.sm,
  },
  progressLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  missionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  timeRemaining: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  completedText: {
    fontSize: typography.fontSize.sm,
    color: colors.success,
    fontWeight: '500',
    marginLeft: spacing.xs,
  },
  weeklyPointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent[100],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  weeklyPointsText: {
    fontSize: typography.fontSize.sm,
    color: colors.accent[600],
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  weeklyTimeRemaining: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  bonusCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  bonusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  bonusTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginLeft: spacing.md,
  },
  bonusDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  bonusRewards: {
    gap: spacing.sm,
  },
  bonusRewardText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    fontWeight: '500',
  },
});

export default MissionsScreen;