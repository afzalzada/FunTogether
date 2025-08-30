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
import { signIn } from '../utils/auth';
import { auth } from '../firebaseConfig';

interface LoginScreenProps {
  navigation: any;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { updateUser } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Information', 'Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      await signIn(email.trim(), password);
      
      // Get the authenticated user
      const user = auth.currentUser;
      if (user) {
        // Update the user context with Firebase user data
        updateUser({
          id: user.uid,
          name: user.displayName || 'User',
          email: user.email || email,
          joinDate: new Date(),
          isPremium: false,
        });
        
        Alert.alert('Welcome Back!', 'Successfully logged in.', [
          { text: 'OK', onPress: () => navigation.navigate('Main') }
        ]);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      let errorMessage = 'Failed to log in. Please try again.';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      }
      
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToSignUp = () => {
    navigation.navigate('SignUp');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={colors.gradients.primary}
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
                colors={['#FFE5F1', '#FF80B0']}
                style={styles.logoGradient}
              >
                <Ionicons name="heart" size={32} color={colors.primary[600]} />
              </LinearGradient>
            </View>
            <Text style={styles.title}>Welcome Back!</Text>
            <Text style={styles.subtitle}>Sign in to continue your journey together</Text>
          </Animatable.View>

          {/* Login Form */}
          <Animatable.View animation="fadeInUp" delay={400}>
            <Card style={styles.formCard}>
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={20} color={colors.text.secondary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Email address"
                    placeholderTextColor={colors.text.secondary}
                    value={email}
                    onChangeText={setEmail}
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
                    placeholder="Password"
                    placeholderTextColor={colors.text.secondary}
                    value={password}
                    onChangeText={setPassword}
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

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <CustomButton
                title={isLoading ? "Signing In..." : "Sign In"}
                onPress={handleLogin}
                disabled={isLoading}
                style={styles.loginButton}
                gradient
                icon={isLoading ? "hourglass" : "log-in"}
              />
            </Card>
          </Animatable.View>

          {/* Sign Up Link */}
          <Animatable.View animation="fadeInUp" delay={600} style={styles.signUpContainer}>
            <Text style={styles.signUpText}>Don't have an account? </Text>
            <TouchableOpacity onPress={navigateToSignUp}>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </TouchableOpacity>
          </Animatable.View>

          {/* Features Preview */}
          <Animatable.View animation="fadeInUp" delay={800} style={styles.featuresContainer}>
            <Text style={styles.featuresTitle}>What's waiting for you:</Text>
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Ionicons name="heart" size={16} color={colors.accent[500]} />
                <Text style={styles.featureText}>Share beautiful memories together</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="game-controller" size={16} color={colors.secondary[500]} />
                <Text style={styles.featureText}>Play fun quizzes and challenges</Text>
              </View>
              <View style={styles.featureItem}>
                <Ionicons name="chatbubble" size={16} color={colors.primary[500]} />
                <Text style={styles.featureText}>Real-time chat with love letters</Text>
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
    shadowColor: colors.primary[500],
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
  },
  forgotPasswordText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[500],
    fontWeight: '500',
  },
  loginButton: {
    marginTop: spacing.md,
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  signUpText: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    opacity: 0.9,
  },
  signUpLink: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  featuresContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  featuresTitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    fontWeight: '600',
    marginBottom: spacing.md,
    opacity: 0.9,
  },
  featuresList: {
    alignItems: 'flex-start',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  featureText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    marginLeft: spacing.sm,
    opacity: 0.8,
  },
});

export default LoginScreen;