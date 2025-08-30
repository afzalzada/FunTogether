import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { signUp } from '../utils/auth';
import { setUserProfile } from '../utils/db';
import { auth } from '../firebaseConfig';

interface SignUpScreenProps {
  navigation: any;
}

const SignUpScreen: React.FC<SignUpScreenProps> = ({ navigation }) => {
  const { updateUser } = useUser();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updateFormData = (field: keyof typeof formData) => (value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const { name, email, password, confirmPassword } = formData;
    
    if (!name.trim()) {
      Alert.alert('Missing Information', 'Please enter your name.');
      return false;
    }
    
    if (!email.trim()) {
      Alert.alert('Missing Information', 'Please enter your email.');
      return false;
    }
    
    if (!email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return false;
    }
    
    if (!password) {
      Alert.alert('Missing Information', 'Please enter a password.');
      return false;
    }
    
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters long.');
      return false;
    }
    
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return false;
    }
    
    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const { name, email, password } = formData;
      
      // Create Firebase user account
      await signUp(email.trim(), password);
      
      // Get the authenticated user
      const user = auth.currentUser;
      if (user) {
        // Create user profile in Firestore
        const userProfile = {
          id: user.uid,
          name: name.trim(),
          email: user.email || email,
          joinDate: new Date(),
          isPremium: false,
          avatarCustomization: {
            style: 'default',
            color: 'blue',
            accessories: [],
            background: 'gradient',
            isUnlocked: true,
          },
          preferences: {
            notificationsEnabled: true,
            dailyReminderTime: '18:00',
            favoriteQuizTypes: [],
            preferredChallengeCategories: [],
            privacyLevel: 'private' as const,
          },
          stats: {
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
          },
          createdAt: new Date(),
          updatedAt: new Date(),
          lastActive: new Date(),
        };
        
        await setUserProfile(user.uid, userProfile);
        
        // Update the user context
        updateUser({
          id: user.uid,
          name: name.trim(),
          email: user.email || email,
          joinDate: new Date(),
          isPremium: false,
        });
        
        Alert.alert(
          'Welcome to FunTogether! 🎉',
          'Your account has been created successfully. Start building beautiful memories together!',
          [{ text: 'Get Started', onPress: () => navigation.navigate('Main') }]
        );
      }
    } catch (error: any) {
      console.error('Sign up error:', error);
      
      let errorMessage = 'Failed to create account. Please try again.';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'An account with this email already exists.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use a stronger password.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      }
      
      Alert.alert('Sign Up Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={colors.gradients.secondary}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animatable.View animation="fadeInDown" delay={200} style={styles.header}>
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={['#E5F3FF', '#80C4FF']}
                style={styles.logoGradient}
              >
                <Ionicons name="people" size={32} color={colors.secondary[600]} />
              </LinearGradient>
            </View>
            <Text style={styles.title}>Join FunTogether</Text>
            <Text style={styles.subtitle}>Create your account and start connecting</Text>
          </Animatable.View>

          {/* Sign Up Form */}
          <Animatable.View animation="fadeInUp" delay={400}>
            <Card style={styles.formCard}>
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Your name"
                    placeholderTextColor={colors.text.secondary}
                    value={formData.name}
                    onChangeText={updateFormData('name')}
                    autoCapitalize="words"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Email address"
                    placeholderTextColor={colors.text.secondary}
                    value={formData.email}
                    onChangeText={updateFormData('email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Password (min 6 characters)"
                    placeholderTextColor={colors.text.secondary}
                    value={formData.password}
                    onChangeText={updateFormData('password')}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    <Ionicons 
                      name={showPassword ? "eye-outline" : "eye-off-outline"} 
                      size={20} 
                      color={colors.text.secondary} 
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm password"
                    placeholderTextColor={colors.text.secondary}
                    value={formData.confirmPassword}
                    onChangeText={updateFormData('confirmPassword')}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  <TouchableOpacity 
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={styles.eyeIcon}
                  >
                    <Ionicons 
                      name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} 
                      size={20} 
                      color={colors.text.secondary} 
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <CustomButton
                title={isLoading ? "Creating Account..." : "Create Account"}
                onPress={handleSignUp}
                disabled={isLoading}
                style={styles.signUpButton}
                gradient
                icon={isLoading ? "hourglass" : "person-add"}
              />

              <View style={styles.termsContainer}>
                <Text style={styles.termsText}>
                  By creating an account, you agree to our{' '}
                  <Text style={styles.termsLink}>Terms of Service</Text>
                  {' '}and{' '}
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>
              </View>
            </Card>
          </Animatable.View>

          {/* Login Link */}
          <Animatable.View animation="fadeInUp" delay={600} style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={navigateToLogin}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </Animatable.View>

          {/* Benefits */}
          <Animatable.View animation="fadeInUp" delay={800} style={styles.benefitsContainer}>
            <Text style={styles.benefitsTitle}>Why couples love FunTogether:</Text>
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <Ionicons name="shield-checkmark" size={16} color={colors.success} />
                <Text style={styles.benefitText}>Private & secure conversations</Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="star" size={16} color={colors.accent[500]} />
                <Text style={styles.benefitText}>Gamified relationship building</Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="cloud" size={16} color={colors.info} />
                <Text style={styles.benefitText}>Cloud sync across all devices</Text>
              </View>
            </View>
          </Animatable.View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoContainer: {
    marginBottom: spacing.lg,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.secondary[500],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text.white,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    opacity: 0.9,
    textAlign: 'center',
    lineHeight: 22,
  },
  formCard: {
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  inputContainer: {
    marginBottom: spacing.lg,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.medium,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.md,
  },
  inputIcon: {
    marginRight: spacing.md,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
  },
  eyeIcon: {
    padding: spacing.sm,
  },
  signUpButton: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  termsContainer: {
    alignItems: 'center',
  },
  termsText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: colors.primary[500],
    fontWeight: '500',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  loginText: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    opacity: 0.9,
  },
  loginLink: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  benefitsContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  benefitsTitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    fontWeight: '600',
    marginBottom: spacing.md,
    opacity: 0.9,
  },
  benefitsList: {
    alignItems: 'flex-start',
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  benefitText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    marginLeft: spacing.sm,
    opacity: 0.8,
  },
});

export default SignUpScreen;