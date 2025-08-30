import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from './Card';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { AvatarCustomization, LevelReward } from '../types';

interface AvatarCustomizationProps {
  currentAvatar: AvatarCustomization;
  userLevel: number;
  availableRewards: LevelReward[];
  onAvatarUpdate: (avatar: AvatarCustomization) => void;
}

const avatarStyles = [
  { id: 'classic', name: 'Classic', icon: '👤', unlockLevel: 1 },
  { id: 'modern', name: 'Modern', icon: '🧑‍💼', unlockLevel: 5 },
  { id: 'cute', name: 'Cute', icon: '🥰', unlockLevel: 10 },
  { id: 'elegant', name: 'Elegant', icon: '👑', unlockLevel: 15 },
];

const avatarColors = [
  { id: 'blue', name: 'Ocean Blue', color: '#3498db', unlockLevel: 1 },
  { id: 'pink', name: 'Rose Pink', color: '#e74c3c', unlockLevel: 3 },
  { id: 'green', name: 'Forest Green', color: '#2ecc71', unlockLevel: 7 },
  { id: 'purple', name: 'Royal Purple', color: '#9b59b6', unlockLevel: 12 },
  { id: 'gold', name: 'Sunset Gold', color: '#f39c12', unlockLevel: 20 },
];

const avatarAccessories = [
  { id: 'none', name: 'None', icon: '⭕', unlockLevel: 1 },
  { id: 'glasses', name: 'Glasses', icon: '👓', unlockLevel: 4 },
  { id: 'hat', name: 'Hat', icon: '👒', unlockLevel: 8 },
  { id: 'crown', name: 'Crown', icon: '👑', unlockLevel: 15 },
  { id: 'flower', name: 'Flower', icon: '🌸', unlockLevel: 18 },
];

const avatarBackgrounds = [
  { id: 'default', name: 'Default', color: '#f8f9fa', unlockLevel: 1 },
  { id: 'gradient', name: 'Gradient', color: 'linear-gradient', unlockLevel: 6 },
  { id: 'hearts', name: 'Hearts', color: '#ffebee', unlockLevel: 11 },
  { id: 'stars', name: 'Stars', color: '#e8f5e8', unlockLevel: 16 },
];

export const AvatarCustomizationComponent: React.FC<AvatarCustomizationProps> = ({
  currentAvatar,
  userLevel,
  availableRewards,
  onAvatarUpdate,
}) => {
  const [selectedTab, setSelectedTab] = useState<'style' | 'color' | 'accessories' | 'background'>('style');
  
  const isItemUnlocked = (unlockLevel: number) => userLevel >= unlockLevel;
  
  const handleItemSelect = (category: string, itemId: string) => {
    const newAvatar = { ...currentAvatar };
    
    switch (category) {
      case 'style':
        newAvatar.style = itemId as any;
        break;
      case 'color':
        newAvatar.color = itemId;
        break;
      case 'accessories':
        if (itemId === 'none') {
          newAvatar.accessories = [];
        } else {
          newAvatar.accessories = [itemId];
        }
        break;
      case 'background':
        newAvatar.background = itemId;
        break;
    }
    
    onAvatarUpdate(newAvatar);
  };
  
  const renderCustomizationGrid = () => {
    let items: any[] = [];
    let category = '';
    
    switch (selectedTab) {
      case 'style':
        items = avatarStyles;
        category = 'style';
        break;
      case 'color':
        items = avatarColors;
        category = 'color';
        break;
      case 'accessories':
        items = avatarAccessories;
        category = 'accessories';
        break;
      case 'background':
        items = avatarBackgrounds;
        category = 'background';
        break;
    }
    
    return (
      <View style={styles.customizationGrid}>
        {items.map((item) => {
          const isUnlocked = isItemUnlocked(item.unlockLevel);
          const isSelected = (
            (category === 'style' && currentAvatar.style === item.id) ||
            (category === 'color' && currentAvatar.color === item.id) ||
            (category === 'accessories' && currentAvatar.accessories.includes(item.id)) ||
            (category === 'background' && currentAvatar.background === item.id)
          );
          
          return (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.customizationItem,
                isSelected && styles.selectedItem,
                !isUnlocked && styles.lockedItem,
              ]}
              onPress={() => {
                if (isUnlocked) {
                  handleItemSelect(category, item.id);
                } else {
                  Alert.alert(
                    'Locked Item',
                    `Unlock at level ${item.unlockLevel}. Keep leveling up!`,
                    [{ text: 'OK' }]
                  );
                }
              }}
            >
              {category === 'color' ? (
                <View
                  style={[
                    styles.colorPreview,
                    { backgroundColor: item.color },
                  ]}
                />
              ) : (
                <Text style={styles.itemIcon}>{item.icon}</Text>
              )}
              
              <Text
                style={[
                  styles.itemName,
                  !isUnlocked && styles.lockedText,
                ]}
              >
                {item.name}
              </Text>
              
              {!isUnlocked && (
                <View style={styles.lockBadge}>
                  <Ionicons name="lock-closed" size={12} color={colors.text.white} />
                  <Text style={styles.lockText}>Lv.{item.unlockLevel}</Text>
                </View>
              )}
              
              {isSelected && (
                <View style={styles.selectedBadge}>
                  <Ionicons name="checkmark" size={16} color={colors.text.white} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };
  
  const tabs = [
    { id: 'style', label: 'Style', icon: 'person' },
    { id: 'color', label: 'Color', icon: 'color-palette' },
    { id: 'accessories', label: 'Accessories', icon: 'glasses' },
    { id: 'background', label: 'Background', icon: 'image' },
  ];
  
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Avatar Customization</Text>
        <Text style={styles.subtitle}>Level {userLevel} • Customize your look!</Text>
      </View>
      
      {/* Avatar Preview */}
      <View style={styles.previewContainer}>
        <LinearGradient
          colors={[
            currentAvatar.background === 'gradient' ? '#667eea' : currentAvatar.color,
            currentAvatar.background === 'gradient' ? '#764ba2' : currentAvatar.color + '80',
          ]}
          style={styles.avatarPreview}
        >
          <Text style={styles.avatarEmoji}>
            {avatarStyles.find(s => s.id === currentAvatar.style)?.icon || '👤'}
          </Text>
          {currentAvatar.accessories.length > 0 && (
            <Text style={styles.accessoryEmoji}>
              {avatarAccessories.find(a => a.id === currentAvatar.accessories[0])?.icon}
            </Text>
          )}
        </LinearGradient>
      </View>
      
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
              size={18}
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
      
      {/* Customization Grid */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {renderCustomizationGrid()}
        
        {/* Level Progress Info */}
        <View style={styles.progressInfo}>
          <Text style={styles.progressTitle}>Unlock Progress</Text>
          <Text style={styles.progressText}>
            Keep leveling up to unlock more customization options!
          </Text>
          <View style={styles.nextUnlocks}>
            {[...avatarStyles, ...avatarColors, ...avatarAccessories, ...avatarBackgrounds]
              .filter(item => item.unlockLevel > userLevel)
              .sort((a, b) => a.unlockLevel - b.unlockLevel)
              .slice(0, 3)
              .map((item, index) => (
                <View key={index} style={styles.nextUnlockItem}>
                  <Text style={styles.nextUnlockText}>
                    Lv.{item.unlockLevel}: {item.name}
                  </Text>
                </View>
              ))
            }
          </View>
        </View>
      </ScrollView>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatarPreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarEmoji: {
    fontSize: 48,
  },
  accessoryEmoji: {
    fontSize: 24,
    position: 'absolute',
    top: -5,
    right: -5,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  activeTab: {
    backgroundColor: colors.primary[500],
  },
  tabText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.text.white,
  },
  scrollContainer: {
    flex: 1,
  },
  customizationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  customizationItem: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  selectedItem: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[100],
  },
  lockedItem: {
    opacity: 0.5,
  },
  itemIcon: {
    fontSize: 32,
    marginBottom: spacing.xs,
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: spacing.xs,
    borderWidth: 2,
    borderColor: colors.border.light,
  },
  itemName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: '500',
    textAlign: 'center',
  },
  lockedText: {
    color: colors.text.light,
  },
  lockBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.text.light,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  lockText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.white,
    marginLeft: 2,
  },
  selectedBadge: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressInfo: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
  },
  progressTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  progressText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  nextUnlocks: {
    gap: spacing.sm,
  },
  nextUnlockItem: {
    backgroundColor: colors.background.card,
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  nextUnlockText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: '500',
  },
});