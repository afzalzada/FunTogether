import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { Audio } from 'expo-av';
import Svg, { Path } from 'react-native-svg';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { ChatMessage, Sticker } from '../types';
import { aiGeneratedChatMessages, availableStickers } from '../services/sampleData';
import { auth } from '../firebaseConfig';
import { sendMessage as sendFirebaseMessage, listenChatMessages } from '../utils/chat';

interface ChatScreenProps {
  route?: {
    params?: {
      chatId?: string;
    };
  };
}

const ChatScreen: React.FC<ChatScreenProps> = ({ route }) => {
  const { user } = useUser();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showStickers, setShowStickers] = useState(false);
  const [showSecretMessages, setShowSecretMessages] = useState(false);
  const [showDoodleModal, setShowDoodleModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [doodlePath, setDoodlePath] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const currentUser = auth.currentUser;
  const chatId = route?.params?.chatId || `${user?.id}_${user?.partnerId}` || 'default_chat';

  // Real-time listener for Firebase messages
  useEffect(() => {
    if (!currentUser) {
      // If no authenticated user, use sample data
      setMessages(aiGeneratedChatMessages);
      return;
    }
    
    const unsubscribe = listenChatMessages(chatId, (firebaseMessages) => {
      // Convert Firebase messages to ChatMessage format
      const convertedMessages = firebaseMessages.map(msg => ({
        id: msg.id,
        senderId: msg.senderId,
        receiverId: msg.receiverId,
        content: msg.text || msg.content,
        type: msg.type || 'text',
        timestamp: msg.timestamp?.toDate ? msg.timestamp.toDate() : new Date(msg.timestamp),
        isRead: msg.isRead || false,
        isSecret: msg.isSecret,
        unlockDate: msg.unlockDate?.toDate ? msg.unlockDate.toDate() : msg.unlockDate,
      }));
      setMessages(convertedMessages);
    });
    
    return unsubscribe;
  }, [currentUser, chatId]);

  const formatMessageTime = (timestamp: Date) => {
    const now = new Date();
    const messageDate = new Date(timestamp);
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const minutes = Math.floor(diffInHours * 60);
      return minutes <= 0 ? 'Just now' : `${minutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const sendMessage = async () => {
    if (newMessage.trim() === '') return;
    
    setIsLoading(true);
    try {
      const messageData = {
        senderId: currentUser?.uid || user?.id || '1',
        receiverId: user?.partnerId || '2',
        text: newMessage.trim(),
        type: 'text',
        isRead: false,
      };

      if (currentUser) {
        // Send to Firebase
        await sendFirebaseMessage(chatId, messageData);
      } else {
        // Fallback to local state (for testing without auth)
        const localMessage: ChatMessage = {
          id: Date.now().toString(),
          senderId: user?.id || '1',
          receiverId: user?.partnerId || '2',
          content: newMessage.trim(),
          type: 'text',
          timestamp: new Date(),
          isRead: false,
        };
        setMessages(prevMessages => [...prevMessages, localMessage]);
      }
      
      setNewMessage('');
      
      // Auto-scroll to bottom after sending
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const sendSticker = async (sticker: Sticker) => {
    setIsLoading(true);
    try {
      const messageData = {
        senderId: currentUser?.uid || user?.id || '1',
        receiverId: user?.partnerId || '2',
        text: sticker.emoji,
        type: 'sticker',
        isRead: false,
      };

      if (currentUser) {
        await sendFirebaseMessage(chatId, messageData);
      } else {
        const localMessage: ChatMessage = {
          id: Date.now().toString(),
          senderId: user?.id || '1',
          receiverId: user?.partnerId || '2',
          content: sticker.emoji,
          type: 'sticker',
          timestamp: new Date(),
          isRead: false,
        };
        setMessages(prevMessages => [...prevMessages, localMessage]);
      }
      
      setShowStickers(false);
    } catch (error) {
      console.error('Error sending sticker:', error);
      Alert.alert('Error', 'Failed to send sticker.');
    } finally {
      setIsLoading(false);
    }
  };

  const sendLoveLetter = () => {
    Alert.prompt(
      'Love Letter 💌',
      'Write a heartfelt message that will be delivered as a surprise!',
      async (text) => {
        if (text && text.trim()) {
          setIsLoading(true);
          try {
            const unlockDate = new Date();
            unlockDate.setHours(unlockDate.getHours() + Math.floor(Math.random() * 48) + 1);

            const messageData = {
              senderId: currentUser?.uid || user?.id || '1',
              receiverId: user?.partnerId || '2',
              text: text.trim(),
              type: 'love_letter',
              isRead: false,
              isSecret: true,
              unlockDate: unlockDate,
            };

            if (currentUser) {
              await sendFirebaseMessage(chatId, messageData);
            } else {
              const localMessage: ChatMessage = {
                id: Date.now().toString(),
                senderId: user?.id || '1',
                receiverId: user?.partnerId || '2',
                content: text.trim(),
                type: 'love_letter',
                timestamp: unlockDate,
                isRead: false,
                isSecret: true,
                unlockDate: unlockDate,
              };
              setMessages(prevMessages => [...prevMessages, localMessage]);
            }
            
            Alert.alert('Love Letter Sent! 💕', `Your secret message will be delivered ${formatMessageTime(unlockDate)}`);
          } catch (error) {
            console.error('Error sending love letter:', error);
            Alert.alert('Error', 'Failed to send love letter.');
          } finally {
            setIsLoading(false);
          }
        }
      },
      'plain-text',
      '',
      'default'
    );
  };

  const sendDoodle = async (pathData: string) => {
    if (!pathData) {
      Alert.alert('Error', 'Please draw something first!');
      return;
    }

    setIsLoading(true);
    try {
      const messageData = {
        senderId: currentUser?.uid || user?.id || '1',
        receiverId: user?.partnerId || '2',
        text: pathData,
        type: 'doodle',
        isRead: false,
      };

      if (currentUser) {
        await sendFirebaseMessage(chatId, messageData);
      } else {
        const localMessage: ChatMessage = {
          id: Date.now().toString(),
          senderId: user?.id || '1',
          receiverId: user?.partnerId || '2',
          content: pathData,
          type: 'doodle',
          timestamp: new Date(),
          isRead: false,
        };
        setMessages(prevMessages => [...prevMessages, localMessage]);
      }
      
      setShowDoodleModal(false);
      setDoodlePath('');
      Alert.alert('Doodle Sent! 🎨', 'Your artwork has been delivered!');
    } catch (error) {
      console.error('Error sending doodle:', error);
      Alert.alert('Error', 'Failed to send doodle.');
    } finally {
      setIsLoading(false);
    }
  };

  const startVoiceRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant microphone permissions to record voice messages.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        android: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_MPEG4AAC,
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_MEDIUM,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
      });
      await recording.startAsync();
      
      recordingRef.current = recording;
      setIsRecording(true);
      setRecordingDuration(0);
      
      // Start duration timer
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording.');
    }
  };

  const stopVoiceRecording = async () => {
    try {
      if (!recordingRef.current) return;
      
      // Clear timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      
      setIsRecording(false);
      recordingRef.current = null;
      
      if (uri && recordingDuration > 0) {
        await sendVoiceMessage(uri);
      }
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording.');
    }
  };

  const sendVoiceMessage = async (audioUri: string) => {
    setIsLoading(true);
    try {
      const messageData = {
        senderId: currentUser?.uid || user?.id || '1',
        receiverId: user?.partnerId || '2',
        text: `Voice message (${recordingDuration}s)`,
        type: 'voice',
        mediaUri: audioUri,
        isRead: false,
      };

      if (currentUser) {
        await sendFirebaseMessage(chatId, messageData);
      } else {
        const localMessage: ChatMessage = {
          id: Date.now().toString(),
          senderId: user?.id || '1',
          receiverId: user?.partnerId || '2',
          content: `Voice message (${recordingDuration}s)`,
          type: 'voice',
          timestamp: new Date(),
          isRead: false,
          mediaUri: audioUri,
        };
        setMessages(prevMessages => [...prevMessages, localMessage]);
      }
      
      setShowVoiceModal(false);
      setRecordingDuration(0);
      Alert.alert('Voice Message Sent! 🎤', 'Your voice message has been delivered!');
    } catch (error) {
      console.error('Error sending voice message:', error);
      Alert.alert('Error', 'Failed to send voice message.');
    } finally {
      setIsLoading(false);
    }
  };

  const getSecretMessages = () => {
    const now = new Date();
    return messages.filter(msg => 
      msg.isSecret && 
      msg.unlockDate && 
      new Date(msg.unlockDate) <= now &&
      msg.receiverId === user?.id
    );
  };

  const renderMessage = (message: ChatMessage, index: number) => {
    const isMyMessage = message.senderId === user?.id;
    const isSecret = message.isSecret && message.unlockDate && new Date(message.unlockDate) > new Date();

    if (isSecret && !showSecretMessages) {
      return null; // Don't show secret messages until unlocked
    }

    return (
      <Animatable.View
        key={message.id}
        animation="fadeInUp"
        delay={index * 50}
        style={[
          styles.messageContainer,
          isMyMessage ? styles.myMessage : styles.partnerMessage,
        ]}
      >
        {message.type === 'love_letter' && (
          <View style={styles.loveLetter}>
            <Ionicons name="mail" size={16} color={colors.accent[500]} />
            <Text style={styles.loveLetterLabel}>Love Letter</Text>
          </View>
        )}
        
        <View
          style={[
            styles.messageBubble,
            isMyMessage ? styles.myMessageBubble : styles.partnerMessageBubble,
            (message.type === 'sticker' || message.type === 'doodle') && styles.stickerBubble,
          ]}
        >
          {message.type === 'sticker' ? (
            <Text style={styles.stickerText}>{message.content}</Text>
          ) : message.type === 'doodle' ? (
            <View style={styles.doodleContainer}>
              <Svg height="100" width="200" style={styles.doodleSvg}>
                <Path d={message.content} stroke="#FF6B6B" strokeWidth="3" fill="none" />
              </Svg>
              <Text style={styles.doodleLabel}>🎨 Doodle</Text>
            </View>
          ) : message.type === 'voice' ? (
            <TouchableOpacity style={styles.voiceMessage}>
              <Ionicons name="play-circle" size={32} color={colors.primary[500]} />
              <Text style={styles.voiceText}>{message.content}</Text>
            </TouchableOpacity>
          ) : (
            <Text
              style={[
                styles.messageText,
                isMyMessage ? styles.myMessageText : styles.partnerMessageText,
              ]}
            >
              {message.content}
            </Text>
          )}
        </View>
        
        <Text style={styles.messageTime}>
          {formatMessageTime(message.timestamp)}
          {isMyMessage && (
            <Ionicons
              name={message.isRead ? 'checkmark-done' : 'checkmark'}
              size={12}
              color={message.isRead ? colors.primary[500] : colors.text.light}
            />
          )}
        </Text>
      </Animatable.View>
    );
  };

  const secretMessages = getSecretMessages();

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Messages */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message, index) => renderMessage(message, index))}
      </ScrollView>

      {/* Sticker Picker Modal */}
      <Modal
        visible={showStickers}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStickers(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.stickerModal}>
            <View style={styles.stickerHeader}>
              <Text style={styles.stickerTitle}>Choose a Sticker</Text>
              <TouchableOpacity onPress={() => setShowStickers(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={availableStickers}
              numColumns={5}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.stickerItem,
                    item.isPremium && !user?.isPremium && styles.premiumSticker,
                  ]}
                  onPress={() => {
                    if (item.isPremium && !user?.isPremium) {
                      Alert.alert('Premium Sticker', 'Upgrade to premium to use this sticker!');
                    } else {
                      sendSticker(item);
                    }
                  }}
                >
                  <Text style={styles.stickerEmoji}>{item.emoji}</Text>
                  {item.isPremium && (
                    <Ionicons
                      name="star"
                      size={12}
                      color={colors.accent[500]}
                      style={styles.premiumIcon}
                    />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Secret Messages Modal */}
      <Modal
        visible={showSecretMessages}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSecretMessages(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.secretModal}>
            <View style={styles.secretHeader}>
              <Text style={styles.secretTitle}>💌 Secret Love Letters</Text>
              <TouchableOpacity onPress={() => setShowSecretMessages(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            {secretMessages.length === 0 ? (
              <View style={styles.emptySecret}>
                <Ionicons name="mail-outline" size={64} color={colors.text.light} />
                <Text style={styles.emptySecretText}>No secret messages yet</Text>
                <Text style={styles.emptySecretSubtext}>Send love letters to surprise each other!</Text>
              </View>
            ) : (
              <ScrollView style={styles.secretMessagesScroll}>
                {secretMessages.map((message) => (
                  <Card key={message.id} style={styles.secretMessageCard}>
                    <Text style={styles.secretMessageContent}>{message.content}</Text>
                    <Text style={styles.secretMessageTime}>
                      Delivered {formatMessageTime(message.timestamp)}
                    </Text>
                  </Card>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputRow}>
          <TouchableOpacity
            style={styles.stickerButton}
            onPress={() => setShowStickers(true)}
          >
            <Ionicons name="happy" size={24} color={colors.primary[500]} />
          </TouchableOpacity>
          
          <TextInput
            style={styles.textInput}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Type a message..."
            placeholderTextColor={colors.text.secondary}
            multiline
            maxLength={500}
          />
          
          <TouchableOpacity
            style={[styles.sendButton, isLoading && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={newMessage.trim() === '' || isLoading}
          >
            <Ionicons
              name={isLoading ? "hourglass" : "send"}
              size={20}
              color={newMessage.trim() === '' || isLoading ? colors.text.light : colors.text.white}
            />
          </TouchableOpacity>
        </View>
        
        <View style={styles.specialActions}>
          <TouchableOpacity style={styles.specialButton} onPress={sendLoveLetter}>
            <Ionicons name="mail" size={20} color={colors.accent[500]} />
            <Text style={styles.specialButtonText}>Love Letter</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.specialButton}
            onPress={() => setShowDoodleModal(true)}
          >
            <Ionicons name="brush" size={20} color={colors.secondary[500]} />
            <Text style={styles.specialButtonText}>Doodle</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.specialButton}
            onPress={() => setShowVoiceModal(true)}
          >
            <Ionicons name="mic" size={20} color={colors.info} />
            <Text style={styles.specialButtonText}>Voice</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  messagesContainer: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  messagesContent: {
    padding: spacing.md,
  },
  messageContainer: {
    marginBottom: spacing.md,
    maxWidth: '80%',
  },
  myMessage: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  partnerMessage: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  loveLetter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  loveLetterLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.accent[500],
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  messageBubble: {
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  myMessageBubble: {
    backgroundColor: colors.primary[500],
  },
  partnerMessageBubble: {
    backgroundColor: colors.background.card,
  },
  stickerBubble: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  messageText: {
    fontSize: typography.fontSize.md,
    lineHeight: 20,
  },
  myMessageText: {
    color: colors.text.white,
  },
  partnerMessageText: {
    color: colors.text.primary,
  },
  stickerText: {
    fontSize: 32,
  },
  messageTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  inputContainer: {
    backgroundColor: colors.background.card,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    padding: spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.sm,
  },
  stickerButton: {
    padding: spacing.sm,
    marginRight: spacing.sm,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border.medium,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    maxHeight: 100,
    marginRight: spacing.sm,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.text.light,
    opacity: 0.6,
  },
  specialActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  specialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
  },
  specialButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    marginLeft: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  stickerModal: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '50%',
  },
  stickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stickerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  stickerItem: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    margin: spacing.xs,
    position: 'relative',
  },
  stickerEmoji: {
    fontSize: 32,
  },
  premiumSticker: {
    opacity: 0.5,
  },
  premiumIcon: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  secretModal: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '70%',
  },
  secretHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  secretTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  emptySecret: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptySecretText: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: spacing.md,
  },
  emptySecretSubtext: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  secretMessagesScroll: {
    maxHeight: 400,
  },
  secretMessageCard: {
    marginBottom: spacing.md,
  },
  secretMessageContent: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  secretMessageTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
});

export default ChatScreen;