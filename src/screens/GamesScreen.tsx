import React, { useState } from 'react';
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
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { ProgressBar } from '../components/ProgressBar';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { Quiz, Question } from '../types';
import { aiGeneratedQuizzes } from '../services/sampleData';

const GamesScreen: React.FC = () => {
  const { userStats, addQuizResult, user } = useUser();
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCategoryQuizzes, setShowCategoryQuizzes] = useState(false);

  const quizzes: Quiz[] = aiGeneratedQuizzes;

  const gameCategories = [
    {
      id: 'know_me',
      title: 'Know Me',
      icon: 'heart',
      color: colors.primary[500],
      gradient: colors.gradients.primary,
      description: 'Test how well you know each other',
    },
    {
      id: 'compatibility',
      title: 'Compatibility',
      icon: 'people',
      color: colors.secondary[500],
      gradient: colors.gradients.secondary,
      description: 'Discover your relationship compatibility',
    },
    {
      id: 'truth_dare',
      title: 'Truth/Dare',
      icon: 'flame',
      color: colors.accent[500],
      gradient: colors.gradients.accent,
      description: 'Fun challenges and revealing questions',
    },
    {
      id: 'trivia',
      title: 'Trivia',
      icon: 'library',
      color: colors.info,
      gradient: ['#E3F2FD', '#BBDEFB'],
      description: 'Test your general knowledge together',
    },
  ];

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setShowCategoryQuizzes(true);
  };

  const handleBackFromCategory = () => {
    setShowCategoryQuizzes(false);
    setSelectedCategory(null);
  };

  const getCategoryQuizzes = (categoryId: string) => {
    return quizzes.filter(quiz => quiz.type === categoryId);
  };

  const handleStartQuiz = (quiz: Quiz) => {
    if (quiz.isPremium && !user?.isPremium) {
      Alert.alert(
        'Premium Feature',
        'This quiz is only available for premium users. Upgrade now!',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => Alert.alert('Upgrade', 'Redirect to premium page') },
        ]
      );
      return;
    }

    setSelectedQuiz(quiz);
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
  };

  const handleAnswerSelect = (answer: string) => {
    if (!selectedQuiz) return;

    const question = selectedQuiz.questions[currentQuestion];
    const isCorrect = answer === question.correctAnswer;
    
    if (isCorrect) {
      setScore(score + question.points);
    }

    setTimeout(() => {
      if (currentQuestion + 1 < selectedQuiz.questions.length) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        // Quiz completed
        setShowResults(true);
        addQuizResult(selectedQuiz.id, score);
      }
    }, 1000);
  };

  const handleCloseQuiz = () => {
    setSelectedQuiz(null);
    setCurrentQuestion(0);
    setScore(0);
    setShowResults(false);
  };

  const getQuizzesByCategory = (categoryId: string) => {
    return quizzes.filter(quiz => quiz.type === categoryId);
  };

  const getQuizIcon = (quizType: string) => {
    const category = gameCategories.find(cat => cat.id === quizType);
    return category?.icon || 'game-controller';
  };

  const getQuizColor = (quizType: string) => {
    const category = gameCategories.find(cat => cat.id === quizType);
    return category?.color || colors.primary[500];
  };

  const getQuizGradient = (quizType: string) => {
    const category = gameCategories.find(cat => cat.id === quizType);
    return category?.gradient || colors.gradients.primary;
  };

  return (
    <View style={styles.container}>
      {showCategoryQuizzes ? (
        // Category Quiz List View
        <View style={styles.categoryView}>
          <View style={styles.categoryHeader}>
            <TouchableOpacity onPress={handleBackFromCategory} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.primary[500]} />
            </TouchableOpacity>
            <Text style={styles.categoryTitle}>
              {gameCategories.find(c => c.id === selectedCategory)?.title} Games
            </Text>
            <View style={styles.placeholder} />
          </View>
          
          <ScrollView style={styles.categoryScrollView} showsVerticalScrollIndicator={false}>
            {getCategoryQuizzes(selectedCategory || '').map((quiz, index) => (
              <Animatable.View
                key={quiz.id}
                animation="fadeInUp"
                delay={index * 100}
              >
                <Card style={styles.quizCard}>
                  <View style={styles.quizHeader}>
                    <View style={styles.quizIconContainer}>
                      <LinearGradient
                        colors={getQuizGradient(quiz.type)}
                        style={styles.quizIconGradient}
                      >
                        <Ionicons
                          name={getQuizIcon(quiz.type)}
                          size={24}
                          color={getQuizColor(quiz.type)}
                        />
                      </LinearGradient>
                    </View>
                    <View style={styles.quizInfo}>
                      <Text style={styles.quizTitle}>{quiz.title}</Text>
                      <Text style={styles.quizDescription}>{quiz.description}</Text>
                      <View style={styles.quizMeta}>
                        <View style={styles.metaItem}>
                          <Ionicons name="help-circle" size={16} color={colors.text.secondary} />
                          <Text style={styles.metaText}>{quiz.totalQuestions} questions</Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Ionicons name="time" size={16} color={colors.text.secondary} />
                          <Text style={styles.metaText}>{quiz.estimatedTime} min</Text>
                        </View>
                        {quiz.isPremium && (
                          <View style={styles.premiumBadge}>
                            <Ionicons name="star" size={12} color={colors.accent[600]} />
                            <Text style={styles.premiumText}>Premium</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <CustomButton
                      title="Play"
                      size="sm"
                      onPress={() => handleStartQuiz(quiz)}
                      icon="play"
                    />
                  </View>
                </Card>
              </Animatable.View>
            ))}
          </ScrollView>
        </View>
      ) : (
        // Main Games View
        <ScrollView showsVerticalScrollIndicator={false}>
        {/* Stats Header */}
        <LinearGradient
          colors={colors.gradients.primary}
          style={styles.statsGradient}
        >
          <View style={styles.statsHeader}>
            <Text style={styles.statsTitle}>Your Gaming Stats</Text>
            <Ionicons name="trophy" size={24} color={colors.accent[400]} />
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{userStats.quizzesPlayed}</Text>
              <Text style={styles.statLabel}>Quizzes Played</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>87%</Text>
              <Text style={styles.statLabel}>Compatibility</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>156</Text>
              <Text style={styles.statLabel}>Quiz Points</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Game Categories */}
        <View style={styles.categoriesContainer}>
          <Text style={styles.sectionTitle}>Game Categories</Text>
          <View style={styles.categoriesGrid}>
            {gameCategories.map((category, index) => (
              <Animatable.View
                key={category.id}
                animation="fadeInUp"
                delay={index * 100}
                style={styles.categoryWrapper}
              >
                <TouchableOpacity 
                  style={styles.categoryCard}
                  onPress={() => handleCategoryClick(category.id)}
                >
                  <LinearGradient
                    colors={category.gradient}
                    style={styles.categoryGradient}
                  >
                    <Ionicons
                      name={category.icon as any}
                      size={32}
                      color={category.color}
                    />
                    <Text style={styles.categoryHeaderTitle}>{category.title}</Text>
                    <Text style={styles.categoryDescription}>{category.description}</Text>
                    <Text style={styles.categoryCount}>
                      {getQuizzesByCategory(category.id).length} games
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animatable.View>
            ))}
          </View>
        </View>

        {/* Featured Quizzes */}
        <View style={styles.quizzesContainer}>
          <Text style={styles.sectionTitle}>Featured Quizzes</Text>
          {quizzes.map((quiz, index) => (
            <Animatable.View
              key={quiz.id}
              animation="fadeInLeft"
              delay={index * 150}
            >
              <Card style={styles.quizCard}>
                <View style={styles.quizHeader}>
                  <View style={styles.quizIconContainer}>
                    <LinearGradient
                      colors={getQuizGradient(quiz.type)}
                      style={styles.quizIconGradient}
                    >
                      <Ionicons
                        name={getQuizIcon(quiz.type)}
                        size={24}
                        color={getQuizColor(quiz.type)}
                      />
                    </LinearGradient>
                  </View>
                  <View style={styles.quizInfo}>
                    <Text style={styles.quizTitle}>{quiz.title}</Text>
                    <Text style={styles.quizDescription}>{quiz.description}</Text>
                    <View style={styles.quizMeta}>
                      <View style={styles.metaItem}>
                        <Ionicons name="help-circle" size={16} color={colors.text.secondary} />
                        <Text style={styles.metaText}>{quiz.totalQuestions} questions</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Ionicons name="time" size={16} color={colors.text.secondary} />
                        <Text style={styles.metaText}>{quiz.estimatedTime} min</Text>
                      </View>
                      {quiz.isPremium && (
                        <View style={styles.premiumBadge}>
                          <Ionicons name="star" size={12} color={colors.accent[600]} />
                          <Text style={styles.premiumText}>Premium</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <CustomButton
                    title="Play"
                    size="sm"
                    onPress={() => handleStartQuiz(quiz)}
                    icon="play"
                  />
                </View>
              </Card>
            </Animatable.View>
          ))}
        </View>

        {/* Daily Challenge */}
        <Card gradient style={styles.dailyChallengeCard}>
          <View style={styles.challengeHeader}>
            <View>
              <Text style={styles.challengeTitle}>Daily Relationship Challenge</Text>
              <Text style={styles.challengeDescription}>
                Complete today's truth or dare challenge together!
              </Text>
            </View>
            <Ionicons name="calendar" size={32} color={colors.accent[500]} />
          </View>
          <CustomButton
            title="Start Challenge"
            onPress={() => Alert.alert('Challenge', 'Truth or Dare challenge started!')}
            icon="flame"
            gradient
          />
        </Card>
      </ScrollView>
      )}

      {/* Quiz Modal */}
      <Modal
        visible={selectedQuiz !== null}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        {selectedQuiz && (
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedQuiz.title}</Text>
              <TouchableOpacity onPress={handleCloseQuiz}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {!showResults ? (
              <View style={styles.quizContent}>
                {/* Progress */}
                <View style={styles.progressContainer}>
                  <Text style={styles.progressText}>
                    Question {currentQuestion + 1} of {selectedQuiz.questions.length}
                  </Text>
                  <ProgressBar
                    progress={(currentQuestion + 1) / selectedQuiz.questions.length}
                    animated
                  />
                </View>

                {/* Question */}
                {selectedQuiz.questions[currentQuestion] && (
                  <View style={styles.questionContainer}>
                    <Text style={styles.questionText}>
                      {selectedQuiz.questions[currentQuestion].text}
                    </Text>

                    <View style={styles.optionsContainer}>
                      {selectedQuiz.questions[currentQuestion].options?.map((option, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.optionButton}
                          onPress={() => handleAnswerSelect(option)}
                        >
                          <Text style={styles.optionText}>{option}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.resultsContainer}>
                <Animatable.View animation="bounceIn" style={styles.resultsContent}>
                  <Ionicons name="trophy" size={64} color={colors.accent[500]} />
                  <Text style={styles.resultsTitle}>Quiz Complete!</Text>
                  <Text style={styles.resultsScore}>You scored {score} points</Text>
                  <Text style={styles.resultsMessage}>
                    Great job! You know each other well! 💕
                  </Text>
                  <CustomButton
                    title="Play Again"
                    onPress={() => handleStartQuiz(selectedQuiz)}
                    style={styles.playAgainButton}
                  />
                </Animatable.View>
              </View>
            )}
          </View>
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  statsGradient: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statsTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.white,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.md,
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
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  categoriesContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryWrapper: {
    width: '48%',
    marginBottom: spacing.md,
  },
  categoryCard: {
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  categoryGradient: {
    padding: spacing.lg,
    alignItems: 'center',
    minHeight: 140,
    justifyContent: 'center',
  },
  categoryHeaderTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  categoryDescription: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
    lineHeight: 16,
  },
  categoryCount: {
    fontSize: typography.fontSize.xs,
    color: colors.text.light,
    marginTop: spacing.xs,
    fontWeight: '500',
  },
  quizzesContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  quizCard: {
    marginBottom: spacing.md,
  },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  quizIconContainer: {
    marginRight: spacing.md,
    marginTop: spacing.xs,
  },
  quizIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  quizTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  quizDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  quizMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
    marginBottom: spacing.xs,
  },
  metaText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  premiumText: {
    fontSize: typography.fontSize.xs,
    color: colors.accent[600],
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  dailyChallengeCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  challengeTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  challengeDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.text.primary,
  },
  quizContent: {
    flex: 1,
    padding: spacing.lg,
  },
  progressContainer: {
    marginBottom: spacing.xl,
  },
  progressText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  questionContainer: {
    flex: 1,
  },
  questionText: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 28,
  },
  optionsContainer: {
    gap: spacing.md,
  },
  optionButton: {
    backgroundColor: colors.background.secondary,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border.light,
  },
  optionText: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    textAlign: 'center',
    fontWeight: '500',
  },
  resultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  resultsContent: {
    alignItems: 'center',
  },
  resultsTitle: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  resultsScore: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.primary[500],
    marginBottom: spacing.sm,
  },
  resultsMessage: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  playAgainButton: {
    marginTop: spacing.lg,
  },
  categoryView: {
    flex: 1,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: spacing.sm,
  },
  categoryTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40, // Same as back button to center title
  },
  categoryScrollView: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});

export default GamesScreen;