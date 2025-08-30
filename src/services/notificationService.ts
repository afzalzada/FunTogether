import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export class NotificationService {
  static async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        return false;
      }

      if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
          name: 'FunTogether',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }
      
      return true;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  static async scheduleLocalNotification(
    title: string,
    body: string,
    trigger: Notifications.NotificationTriggerInput,
    data?: any
  ): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger,
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  // Schedule daily mood reminder
  static async scheduleDailyMoodReminder(hour: number = 9, minute: number = 0): Promise<string | null> {
    return this.scheduleLocalNotification(
      'How are you feeling today? 💝',
      'Share your mood with your partner and strengthen your connection!',
      {
        hour,
        minute,
        repeats: true,
      },
      { type: 'mood_reminder' }
    );
  }

  // Schedule streak reminder
  static async scheduleStreakReminder(hour: number = 20, minute: number = 0): Promise<string | null> {
    return this.scheduleLocalNotification(
      'Keep your streak alive! 🔥',
      "Don't forget to complete today's activities with your partner!",
      {
        hour,
        minute,
        repeats: true,
      },
      { type: 'streak_reminder' }
    );
  }

  // Schedule mission reminder
  static async scheduleMissionReminder(): Promise<string | null> {
    return this.scheduleLocalNotification(
      'New missions available! 🎯',
      'Complete daily missions to earn bonus rewards and strengthen your bond!',
      {
        hour: 10,
        minute: 0,
        repeats: true,
      },
      { type: 'mission_reminder' }
    );
  }

  // Schedule partner activity notification
  static async schedulePartnerActivityNotification(partnerName: string, activity: string): Promise<string | null> {
    return this.scheduleLocalNotification(
      `${partnerName} is thinking of you! 💕`,
      activity,
      { seconds: 5 },
      { type: 'partner_activity' }
    );
  }

  // Schedule AI tip notification
  static async scheduleAITipNotification(tipTitle: string, tipCategory: string): Promise<string | null> {
    return this.scheduleLocalNotification(
      `💡 AI Tip: ${tipTitle}`,
      `New ${tipCategory} advice from your relationship coach!`,
      { seconds: 10 },
      { type: 'ai_tip' }
    );
  }

  // Cancel all notifications
  static async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling notifications:', error);
    }
  }

  // Cancel specific notification
  static async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  // Get all scheduled notifications
  static async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  // Schedule weekly challenge reminder
  static async scheduleWeeklyChallengeReminder(): Promise<string | null> {
    return this.scheduleLocalNotification(
      'New weekly challenge! 🏆',
      'Check out this week\'s relationship challenge and earn amazing rewards!',
      {
        weekday: 1, // Monday
        hour: 9,
        minute: 0,
        repeats: true,
      },
      { type: 'weekly_challenge' }
    );
  }

  // Schedule anniversary reminder
  static async scheduleAnniversaryReminder(
    anniversaryDate: Date,
    title: string,
    daysBefore: number = 7
  ): Promise<string | null> {
    const reminderDate = new Date(anniversaryDate);
    reminderDate.setDate(reminderDate.getDate() - daysBefore);

    return this.scheduleLocalNotification(
      `Anniversary coming up! 💖`,
      `${title} is in ${daysBefore} days. Start planning something special!`,
      { date: reminderDate },
      { type: 'anniversary_reminder', daysBefore }
    );
  }
}

// Notification types for easy reference
export const NotificationTypes = {
  MOOD_REMINDER: 'mood_reminder',
  STREAK_REMINDER: 'streak_reminder',
  MISSION_REMINDER: 'mission_reminder',
  PARTNER_ACTIVITY: 'partner_activity',
  AI_TIP: 'ai_tip',
  WEEKLY_CHALLENGE: 'weekly_challenge',
  ANNIVERSARY_REMINDER: 'anniversary_reminder',
} as const;

export type NotificationType = typeof NotificationTypes[keyof typeof NotificationTypes];