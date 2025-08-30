import AsyncStorage from '@react-native-async-storage/async-storage';
import { Reminder } from '../types';

export const formatDate = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', options);
};

export const formatTime = (date: Date): string => {
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  };
  return date.toLocaleTimeString('en-US', options);
};

export const getTimeUntilDate = (targetDate: Date): string => {
  const now = new Date();
  const timeDiff = targetDate.getTime() - now.getTime();
  
  if (timeDiff <= 0) {
    return 'Event has passed';
  }
  
  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} left`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} left`;
  } else {
    return `${minutes} minute${minutes > 1 ? 's' : ''} left`;
  }
};

export const isToday = (date: Date): boolean => {
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

export const isTomorrow = (date: Date): boolean => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return date.toDateString() === tomorrow.toDateString();
};

export const getUpcomingReminders = async (): Promise<Reminder[]> => {
  try {
    const remindersData = await AsyncStorage.getItem('reminders');
    if (!remindersData) return [];
    
    const reminders: Reminder[] = JSON.parse(remindersData);
    const now = new Date();
    
    return reminders
      .filter(reminder => {
        const reminderDate = new Date(reminder.date);
        return reminderDate >= now && reminder.isActive;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  } catch (error) {
    console.error('Error getting upcoming reminders:', error);
    return [];
  }
};

export const saveReminder = async (reminder: Reminder): Promise<void> => {
  try {
    const remindersData = await AsyncStorage.getItem('reminders');
    const reminders: Reminder[] = remindersData ? JSON.parse(remindersData) : [];
    
    const existingIndex = reminders.findIndex(r => r.id === reminder.id);
    if (existingIndex >= 0) {
      reminders[existingIndex] = reminder;
    } else {
      reminders.push(reminder);
    }
    
    await AsyncStorage.setItem('reminders', JSON.stringify(reminders));
  } catch (error) {
    console.error('Error saving reminder:', error);
  }
};

export const deleteReminder = async (reminderId: string): Promise<void> => {
  try {
    const remindersData = await AsyncStorage.getItem('reminders');
    if (!remindersData) return;
    
    const reminders: Reminder[] = JSON.parse(remindersData);
    const filteredReminders = reminders.filter(r => r.id !== reminderId);
    
    await AsyncStorage.setItem('reminders', JSON.stringify(filteredReminders));
  } catch (error) {
    console.error('Error deleting reminder:', error);
  }
};

export const calculatePoints = (action: 'memory' | 'quiz' | 'challenge' | 'streak', value?: number): number => {
  switch (action) {
    case 'memory':
      return 10;
    case 'quiz':
      return value || 20;
    case 'challenge':
      return value || 25;
    case 'streak':
      return 5;
    default:
      return 0;
  }
};

export const getRandomEncouragement = (): string => {
  const encouragements = [
    "You're doing great! Keep it up! 💪",
    "Amazing progress! Your bond is getting stronger! ❤️",
    "Love is in the air! Keep creating memories! 🌟",
    "You two are unstoppable! 🔥",
    "Beautiful work! Your relationship is flourishing! 🌸",
    "Keep shining together! ✨",
    "Your love story is inspiring! 💕",
    "Together you can achieve anything! 🚀",
  ];
  
  return encouragements[Math.floor(Math.random() * encouragements.length)];
};

export const generateConfetti = () => {
  // This would integrate with a confetti animation library
  console.log('🎉 Confetti animation triggered! 🎉');
};