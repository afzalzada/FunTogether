import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius, shadows } from '../theme/theme';
import ChatScreen from '../screens/ChatScreen';
import { useUser } from '../context/UserContext';

const { width, height } = Dimensions.get('window');

interface FloatingChatProps {
  visible?: boolean;
}

export const FloatingChat: React.FC<FloatingChatProps> = ({ visible = true }) => {
  const { user } = useUser();
  const [showChatModal, setShowChatModal] = useState(false);

  const handleChatPress = () => {
    setShowChatModal(true);
  };

  if (!visible) return null;

  return (
    <>
      {/* Fixed Chat Button - Bottom Right */}
      <View style={styles.floatingButton}>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={handleChatPress}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#E9D5FF', '#C4B5FD']} // Purple gradient
            style={styles.buttonGradient}
          >
            <Ionicons 
              name="chatbubble" 
              size={24} 
              color="#7C3AED" 
            />
            {/* Notification badge */}
            <View style={styles.notificationBadge}>
              <Text style={styles.badgeText}>3</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Chat Modal */}
      <Modal
        visible={showChatModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowChatModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.headerInfo}>
              <Ionicons 
                name="chatbubble" 
                size={24} 
                color="#7C3AED" 
              />
              <View style={styles.headerText}>
                <Text style={styles.modalTitle}>Chat</Text>
                <Text style={styles.modalSubtitle}>with {user?.partnerName || 'Partner'}</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => setShowChatModal(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
          <ChatScreen />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    zIndex: 1000,
  },
  chatButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    ...shadows.lg,
  },
  buttonGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.error,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background.primary,
  },
  badgeText: {
    color: colors.text.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    backgroundColor: colors.background.primary,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    marginLeft: spacing.sm,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  modalSubtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  closeButton: {
    padding: spacing.xs,
  },
});