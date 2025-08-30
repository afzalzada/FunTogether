import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing } from '../theme/theme';
import { TabParamList, RootStackParamList } from '../types';
import { useUser } from '../context/UserContext';
import { auth } from '../firebaseConfig';
import { FloatingChat } from '../components/FloatingChat';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import MemoriesScreen from '../screens/MemoriesScreen';
import GamesScreen from '../screens/GamesScreen';
import ChallengesScreen from '../screens/ChallengesScreen';
import ChatScreen from '../screens/ChatScreen';
import GrowthScreen from '../screens/GrowthScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

// Custom Header Component with Profile
const CustomHeader: React.FC<{ title: string }> = ({ title }) => {
  const { user, userStats } = useUser();
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleProfilePress = () => {
    setShowProfileModal(true);
  };

  return (
    <>
      <LinearGradient
        colors={colors.gradients.primary}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Text style={styles.headerSubtitle}>Level {userStats.level} • {userStats.totalPoints} XP</Text>
          </View>
          <TouchableOpacity style={styles.profileButton} onPress={handleProfilePress}>
            <View style={styles.profileAvatar}>
              <Ionicons name="person" size={20} color={colors.text.white} />
              {user?.isPremium && (
                <View style={styles.premiumBadge}>
                  <Ionicons name="star" size={12} color={colors.accent[600]} />
                </View>
              )}
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name}</Text>
              <Text style={styles.profilePartner}>with {user?.partnerName}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </LinearGradient>
      
      {/* Profile Modal */}
      <Modal
        visible={showProfileModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowProfileModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Profile</Text>
            <TouchableOpacity onPress={() => setShowProfileModal(false)}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
          <ProfileScreen />
        </View>
      </Modal>
    </>
  );
};

// Main Tab Navigator (authenticated users)
const MainTabNavigator: React.FC = () => {
  const { user } = useUser();
  
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            switch (route.name) {
              case 'Home':
                iconName = focused ? 'home' : 'home-outline';
                break;
              case 'Memories':
                iconName = focused ? 'camera' : 'camera-outline';
                break;
              case 'Games':
                iconName = focused ? 'game-controller' : 'game-controller-outline';
                break;
              case 'Challenges':
                iconName = focused ? 'trophy' : 'trophy-outline';
                break;
              case 'Growth':
                iconName = focused ? 'trending-up' : 'trending-up-outline';
                break;
              default:
                iconName = 'help-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: colors.primary[500],
          tabBarInactiveTintColor: colors.text.secondary,
          tabBarStyle: {
            backgroundColor: colors.background.primary,
            borderTopColor: colors.border.light,
            borderTopWidth: 1,
            paddingBottom: 6,
            paddingTop: 6,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '500',
          },
          header: ({ route }) => {
            const getScreenTitle = () => {
              switch (route.name) {
                case 'Home': return 'FunTogether';
                case 'Memories': return 'Our Memories';
                case 'Games': return 'Games & Quizzes';
                case 'Challenges': return 'Challenges';
                case 'Growth': return 'Growth Together';
                default: return 'FunTogether';
              }
            };
            return <CustomHeader title={getScreenTitle()} />;
          },
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ headerShown: true }}
        />
        <Tab.Screen 
          name="Memories" 
          component={MemoriesScreen}
          options={{ headerShown: true }}
        />
        <Tab.Screen 
          name="Games" 
          component={GamesScreen}
          options={{ headerShown: true }}
        />
        <Tab.Screen 
          name="Challenges" 
          component={ChallengesScreen}
          options={{ headerShown: true }}
        />
        <Tab.Screen 
          name="Growth" 
          component={GrowthScreen}
          options={{ headerShown: true }}
        />
      </Tab.Navigator>
      
      {/* Floating Chat Button */}
      <FloatingChat visible={true} />
    </View>
  );
};

// Main App Navigator with Authentication Flow
export const AppNavigator: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setIsAuthenticated(!!user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  if (isLoading) {
    // Show loading screen while checking auth state
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={colors.gradients.primary}
          style={styles.loadingGradient}
        >
          <View style={styles.loadingContent}>
            <Ionicons name="heart" size={64} color={colors.text.white} />
            <Text style={styles.loadingText}>FunTogether</Text>
            <Text style={styles.loadingSubtext}>Loading your memories...</Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        // Authenticated user screens
        <Stack.Screen name="Main" component={MainTabNavigator} />
      ) : (
        // Authentication screens
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  headerGradient: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text.white,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    opacity: 0.9,
    marginTop: 2,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 25,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    position: 'relative',
  },
  premiumBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    alignItems: 'flex-end',
  },
  profileName: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.white,
  },
  profilePartner: {
    fontSize: typography.fontSize.xs,
    color: colors.text.white,
    opacity: 0.8,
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
    paddingTop: spacing.xl,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.text.primary,
  },
  loadingContainer: {
    flex: 1,
  },
  loadingGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text.white,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  loadingSubtext: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    opacity: 0.8,
  },
});