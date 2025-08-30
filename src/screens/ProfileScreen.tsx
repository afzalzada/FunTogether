import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Modal,
  TextInput,
  Image,
  Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import * as ImagePicker from 'expo-image-picker';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { ProgressBar } from '../components/ProgressBar';
import { colors, typography, spacing, borderRadius } from '../theme/theme';

const ProfileScreen: React.FC = () => {
  const { user, userStats, badges, updateUser } = useUser();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [privateMode, setPrivateMode] = useState(false);
  const [selectedSection, setSelectedSection] = useState<'overview' | 'badges' | 'settings'>('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    partnerName: user?.partnerName || '',
    profilePicture: user?.avatar || '',
  });
  const [partnerForm, setPartnerForm] = useState({
    partnerName: user?.partnerName || '',
    relationshipType: 'couple' as 'couple' | 'friends',
    notificationsEnabled: true,
    shareCalendar: true,
    shareMemories: true,
  });

  const achievements = [
    { id: '1', title: 'First Memory', description: 'Added your first memory', icon: 'camera', unlocked: true },
    { id: '2', title: 'Quiz Master', description: 'Completed 10 quizzes', icon: 'school', unlocked: true },
    { id: '3', title: 'Challenge Champion', description: 'Completed 25 challenges', icon: 'trophy', unlocked: false },
    { id: '4', title: 'Streak Keeper', description: '30-day streak', icon: 'flame', unlocked: false },
    { id: '5', title: 'Love Expert', description: '95% compatibility score', icon: 'heart', unlocked: true },
    { id: '6', title: 'Social Butterfly', description: 'Shared 50 memories', icon: 'people', unlocked: false },
  ];

  const settingsOptions = [
    {
      id: 'notifications',
      title: 'Push Notifications',
      description: 'Get notified about new challenges and reminders',
      icon: 'notifications',
      type: 'toggle',
      value: notificationsEnabled,
      onToggle: setNotificationsEnabled,
    },
    {
      id: 'private',
      title: 'Private Mode',
      description: 'Hide your activity from other couples',
      icon: 'eye-off',
      type: 'toggle',
      value: privateMode,
      onToggle: setPrivateMode,
    },
    {
      id: 'backup',
      title: 'Backup & Sync',
      description: 'Automatically backup your memories',
      icon: 'cloud',
      type: 'button',
      action: () => Alert.alert('Backup', 'Backup settings'),
    },
    {
      id: 'premium',
      title: 'Upgrade to Premium',
      description: 'Unlock all features and content',
      icon: 'star',
      type: 'button',
      isPremium: true,
      action: () => Alert.alert('Premium', 'Upgrade to premium'),
    },
    {
      id: 'support',
      title: 'Help & Support',
      description: 'Get help or send feedback',
      icon: 'help-circle',
      type: 'button',
      action: () => Alert.alert('Support', 'Contact support'),
    },
    {
      id: 'about',
      title: 'About FunTogether',
      description: 'Version 1.0.0',
      icon: 'information-circle',
      type: 'button',
      action: () => Alert.alert('About', 'FunTogether v1.0.0'),
    },
  ];

  const levelProgress = (userStats.totalPoints % 100) / 100;
  const unlockedBadges = achievements.filter(a => a.unlocked).length;

  const handleEditProfile = () => {
    setEditForm({
      name: user?.name || '',
      email: user?.email || '',
      partnerName: user?.partnerName || '',
      profilePicture: user?.avatar || '',
    });
    setShowEditModal(true);
  };

  const handleChangeProfilePicture = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions to change profile picture.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setEditForm(prev => ({ ...prev, profilePicture: result.assets[0].uri }));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const handleInvitePartner = () => {
    setShowInviteModal(true);
  };

  const handleSendInvitation = async () => {
    try {
      const inviteMessage = `Hey! I'd love for you to join me on FunTogether - an amazing app for couples to strengthen their bond through fun activities, games, and shared experiences! 

Download it here: [App Store/Play Store Link]

Use my invite code: ${user?.id?.substring(0, 8)?.toUpperCase() || 'LOVE2024'}`;

      await Share.share({
        message: inviteMessage,
        title: 'Join me on FunTogether!',
      });
      
      setShowInviteModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to send invitation. Please try again.');
    }
  };

  const handleSaveProfile = async () => {
    if (!editForm.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }
    
    try {
      if (updateUser && user) {
        const updatedUser: typeof user = {
          ...user,
          name: editForm.name.trim(),
          email: editForm.email.trim(),
          partnerName: editForm.partnerName.trim(),
          avatar: editForm.profilePicture,
        };
        updateUser(updatedUser);
        Alert.alert('Success', 'Profile updated successfully!');
        setShowEditModal(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  const handlePartnerSettings = () => {
    setPartnerForm({
      partnerName: user?.partnerName || '',
      relationshipType: 'couple',
      notificationsEnabled: true,
      shareCalendar: true,
      shareMemories: true,
    });
    setShowPartnerModal(true);
  };

  const handleSavePartnerSettings = async () => {
    if (!partnerForm.partnerName.trim()) {
      Alert.alert('Error', 'Partner name is required');
      return;
    }
    
    try {
      if (updateUser && user) {
        const updatedUser: typeof user = {
          ...user,
          partnerName: partnerForm.partnerName.trim(),
        };
        updateUser(updatedUser);
        Alert.alert('Success', 'Partner settings updated successfully!');
        setShowPartnerModal(false);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update partner settings. Please try again.');
    }
  };

  const renderOverview = () => (
    <>
      {/* Profile Header */}
      <LinearGradient
        colors={colors.gradients.primary}
        style={styles.profileHeader}
      >
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <Ionicons name="person" size={32} color={colors.text.white} />
              )}
            </View>
            {user?.isPremium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={16} color={colors.accent[600]} />
              </View>
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <Text style={styles.partnerInfo}>
              💕 Connected with {user?.partnerName}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
          <Ionicons name="pencil" size={20} color={colors.text.white} />
        </TouchableOpacity>
      </LinearGradient>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <Animatable.View animation="fadeInUp" delay={200}>
          <Card style={styles.statsCard}>
            <Text style={styles.statsTitle}>Your Progress</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userStats.level}</Text>
                <Text style={styles.statLabel}>Level</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userStats.totalPoints}</Text>
                <Text style={styles.statLabel}>Total Points</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{userStats.currentStreak}</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>
            </View>
            <View style={styles.progressContainer}>
              <Text style={styles.progressLabel}>Level {userStats.level} Progress</Text>
              <ProgressBar
                progress={levelProgress}
                showLabel={false}
                animated
                gradient
              />
              <Text style={styles.progressText}>
                {userStats.totalPoints % 100} / 100 XP to next level
              </Text>
            </View>
          </Card>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={400}>
          <Card style={styles.activityCard}>
            <Text style={styles.statsTitle}>Activity Summary</Text>
            <View style={styles.activityGrid}>
              <View style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons name="camera" size={24} color={colors.primary[500]} />
                </View>
                <View style={styles.activityText}>
                  <Text style={styles.activityNumber}>{userStats.memoriesCount}</Text>
                  <Text style={styles.activityLabel}>Memories</Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons name="game-controller" size={24} color={colors.secondary[500]} />
                </View>
                <View style={styles.activityText}>
                  <Text style={styles.activityNumber}>{userStats.quizzesPlayed}</Text>
                  <Text style={styles.activityLabel}>Quizzes</Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons name="trophy" size={24} color={colors.accent[500]} />
                </View>
                <View style={styles.activityText}>
                  <Text style={styles.activityNumber}>{userStats.challengesCompleted}</Text>
                  <Text style={styles.activityLabel}>Challenges</Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Ionicons name="ribbon" size={24} color={colors.success} />
                </View>
                <View style={styles.activityText}>
                  <Text style={styles.activityNumber}>{unlockedBadges}</Text>
                  <Text style={styles.activityLabel}>Badges</Text>
                </View>
              </View>
            </View>
          </Card>
        </Animatable.View>
      </View>

      {/* Quick Actions */}
      <Card style={styles.quickActionsCard}>
        <Text style={styles.statsTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity style={styles.quickAction} onPress={handlePartnerSettings}>
            <Ionicons name="people" size={32} color={colors.secondary[500]} />
            <Text style={styles.quickActionText}>Partner Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={handleInvitePartner}>
            <Ionicons name="person-add" size={32} color={colors.success} />
            <Text style={styles.quickActionText}>Invite Partner</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction}>
            <Ionicons name="calendar" size={32} color={colors.accent[500]} />
            <Text style={styles.quickActionText}>Reminders</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction}>
            <Ionicons name="gift" size={32} color={colors.primary[500]} />
            <Text style={styles.quickActionText}>Rewards</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction}>
            <Ionicons name="share" size={32} color={colors.info} />
            <Text style={styles.quickActionText}>Share App</Text>
          </TouchableOpacity>
        </View>
      </Card>
    </>
  );

  const renderBadges = () => (
    <Card style={styles.badgesCard}>
      <Text style={styles.statsTitle}>Achievements & Badges</Text>
      <Text style={styles.badgesSubtitle}>
        {unlockedBadges} of {achievements.length} badges unlocked
      </Text>
      <View style={styles.badgesGrid}>
        {achievements.map((badge, index) => (
          <Animatable.View
            key={badge.id}
            animation="fadeInUp"
            delay={index * 100}
            style={styles.badgeWrapper}
          >
            <View style={[styles.badgeItem, !badge.unlocked && styles.lockedBadge]}>
              <View style={[styles.badgeIcon, !badge.unlocked && styles.lockedBadgeIcon]}>
                <Ionicons
                  name={badge.icon as any}
                  size={28}
                  color={badge.unlocked ? colors.accent[500] : colors.text.light}
                />
              </View>
              <Text style={[styles.badgeTitle, !badge.unlocked && styles.lockedBadgeTitle]}>
                {badge.title}
              </Text>
              <Text style={[styles.badgeDescription, !badge.unlocked && styles.lockedBadgeDescription]}>
                {badge.description}
              </Text>
              {badge.unlocked && (
                <View style={styles.unlockedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                  <Text style={styles.unlockedText}>Unlocked</Text>
                </View>
              )}
            </View>
          </Animatable.View>
        ))}
      </View>
    </Card>
  );

  const renderSettings = () => (
    <>
      {settingsOptions.map((option, index) => (
        <Animatable.View key={option.id} animation="fadeInUp" delay={index * 100}>
          <Card style={styles.settingCard}>
            <View style={styles.settingHeader}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, option.isPremium && styles.premiumSettingIcon]}>
                  <Ionicons
                    name={option.icon as any}
                    size={24}
                    color={option.isPremium ? colors.accent[500] : colors.primary[500]}
                  />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>
                    {option.title}
                    {option.isPremium && (
                      <Ionicons name="star" size={16} color={colors.accent[500]} style={styles.premiumIcon} />
                    )}
                  </Text>
                  <Text style={styles.settingDescription}>{option.description}</Text>
                </View>
              </View>
              {option.type === 'toggle' && (
                <Switch
                  value={option.value}
                  onValueChange={option.onToggle}
                  trackColor={{ false: colors.border.medium, true: colors.primary[300] }}
                  thumbColor={option.value ? colors.primary[500] : colors.text.light}
                />
              )}
              {option.type === 'button' && (
                <TouchableOpacity onPress={option.action}>
                  <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
                </TouchableOpacity>
              )}
            </View>
          </Card>
        </Animatable.View>
      ))}
    </>
  );

  const sections = [
    { id: 'overview', label: 'Overview', icon: 'person' },
    { id: 'badges', label: 'Badges', icon: 'ribbon' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <View style={styles.container}>
      {/* Section Tabs */}
      <View style={styles.sectionTabs}>
        {sections.map((section) => (
          <TouchableOpacity
            key={section.id}
            style={[
              styles.sectionTab,
              selectedSection === section.id && styles.activeSectionTab,
            ]}
            onPress={() => setSelectedSection(section.id as any)}
          >
            <Ionicons
              name={section.icon as any}
              size={20}
              color={selectedSection === section.id ? colors.text.white : colors.text.secondary}
            />
            <Text
              style={[
                styles.sectionTabText,
                selectedSection === section.id && styles.activeSectionTabText,
              ]}
            >
              {section.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {selectedSection === 'overview' && renderOverview()}
        {selectedSection === 'badges' && renderBadges()}
        {selectedSection === 'settings' && renderSettings()}
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.editModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.editModalContent}
              contentContainerStyle={styles.editScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Profile Picture Section */}
              <View style={styles.editField}>
                <Text style={styles.editLabel}>Profile Picture</Text>
                <View style={styles.profilePictureSection}>
                  <View style={styles.profilePicturePreview}>
                    {editForm.profilePicture ? (
                      <Image source={{ uri: editForm.profilePicture }} style={styles.profilePictureImage} />
                    ) : (
                      <Ionicons name="person" size={40} color={colors.text.secondary} />
                    )}
                  </View>
                  <TouchableOpacity 
                    style={styles.changePictureButton} 
                    onPress={handleChangeProfilePicture}
                  >
                    <Ionicons name="camera" size={20} color={colors.primary[500]} />
                    <Text style={styles.changePictureText}>Change Picture</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.editField}>
                <Text style={styles.editLabel}>Name</Text>
                <TextInput
                  style={styles.editInput}
                  value={editForm.name}
                  onChangeText={(text) => setEditForm(prev => ({ ...prev, name: text }))}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.text.secondary}
                />
              </View>

              <View style={styles.editField}>
                <Text style={styles.editLabel}>Email</Text>
                <TextInput
                  style={styles.editInput}
                  value={editForm.email}
                  onChangeText={(text) => setEditForm(prev => ({ ...prev, email: text }))}
                  placeholder="Enter your email"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.editField}>
                <Text style={styles.editLabel}>Partner Name</Text>
                <TextInput
                  style={styles.editInput}
                  value={editForm.partnerName}
                  onChangeText={(text) => setEditForm(prev => ({ ...prev, partnerName: text }))}
                  placeholder="Enter your partner's name"
                  placeholderTextColor={colors.text.secondary}
                />
              </View>
            </ScrollView>
            
            {/* Modal Footer with Buttons */}
            <View style={styles.editModalFooter}>
              <TouchableOpacity 
                style={[styles.editModalButton, styles.cancelButton]} 
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.editModalButton, styles.saveButton]} 
                onPress={handleSaveProfile}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Partner Settings Modal */}
      <Modal visible={showPartnerModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.editModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Partner Settings</Text>
              <TouchableOpacity onPress={() => setShowPartnerModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.editModalContent}
              contentContainerStyle={styles.editScrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.editField}>
                <Text style={styles.editLabel}>Partner Name</Text>
                <TextInput
                  style={styles.editInput}
                  value={partnerForm.partnerName}
                  onChangeText={(text) => setPartnerForm(prev => ({ ...prev, partnerName: text }))}
                  placeholder="Enter your partner's name"
                  placeholderTextColor={colors.text.secondary}
                />
              </View>

              <View style={styles.editField}>
                <Text style={styles.editLabel}>Relationship Type</Text>
                <View style={styles.relationshipOptions}>
                  <TouchableOpacity 
                    style={[
                      styles.relationshipOption,
                      partnerForm.relationshipType === 'couple' && styles.selectedRelationshipOption
                    ]}
                    onPress={() => setPartnerForm(prev => ({ ...prev, relationshipType: 'couple' }))}
                  >
                    <Ionicons 
                      name="heart" 
                      size={20} 
                      color={partnerForm.relationshipType === 'couple' ? colors.primary[500] : colors.text.secondary}
                    />
                    <Text style={[
                      styles.relationshipText,
                      partnerForm.relationshipType === 'couple' && styles.selectedRelationshipText
                    ]}>Couple</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.relationshipOption,
                      partnerForm.relationshipType === 'friends' && styles.selectedRelationshipOption
                    ]}
                    onPress={() => setPartnerForm(prev => ({ ...prev, relationshipType: 'friends' }))}
                  >
                    <Ionicons 
                      name="people" 
                      size={20} 
                      color={partnerForm.relationshipType === 'friends' ? colors.primary[500] : colors.text.secondary}
                    />
                    <Text style={[
                      styles.relationshipText,
                      partnerForm.relationshipType === 'friends' && styles.selectedRelationshipText
                    ]}>Friends</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.settingsSection}>
                <Text style={styles.editLabel}>Sharing Preferences</Text>
                
                <View style={styles.settingRow}>
                  <View style={styles.settingRowInfo}>
                    <Ionicons name="notifications" size={20} color={colors.primary[500]} />
                    <Text style={styles.settingRowText}>Notifications</Text>
                  </View>
                  <Switch
                    value={partnerForm.notificationsEnabled}
                    onValueChange={(value) => setPartnerForm(prev => ({ ...prev, notificationsEnabled: value }))}
                    trackColor={{ false: colors.border.medium, true: colors.primary[300] }}
                    thumbColor={partnerForm.notificationsEnabled ? colors.primary[500] : colors.text.light}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingRowInfo}>
                    <Ionicons name="calendar" size={20} color={colors.primary[500]} />
                    <Text style={styles.settingRowText}>Share Calendar</Text>
                  </View>
                  <Switch
                    value={partnerForm.shareCalendar}
                    onValueChange={(value) => setPartnerForm(prev => ({ ...prev, shareCalendar: value }))}
                    trackColor={{ false: colors.border.medium, true: colors.primary[300] }}
                    thumbColor={partnerForm.shareCalendar ? colors.primary[500] : colors.text.light}
                  />
                </View>

                <View style={styles.settingRow}>
                  <View style={styles.settingRowInfo}>
                    <Ionicons name="camera" size={20} color={colors.primary[500]} />
                    <Text style={styles.settingRowText}>Share Memories</Text>
                  </View>
                  <Switch
                    value={partnerForm.shareMemories}
                    onValueChange={(value) => setPartnerForm(prev => ({ ...prev, shareMemories: value }))}
                    trackColor={{ false: colors.border.medium, true: colors.primary[300] }}
                    thumbColor={partnerForm.shareMemories ? colors.primary[500] : colors.text.light}
                  />
                </View>
              </View>
            </ScrollView>
            
            {/* Modal Footer with Buttons */}
            <View style={styles.editModalFooter}>
              <TouchableOpacity 
                style={[styles.editModalButton, styles.cancelButton]} 
                onPress={() => setShowPartnerModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.editModalButton, styles.saveButton]} 
                onPress={handleSavePartnerSettings}
              >
                <Text style={styles.saveButtonText}>Save Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Partner Invitation Modal */}
      <Modal visible={showInviteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.inviteModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Invite Your Partner 💕</Text>
              <TouchableOpacity onPress={() => setShowInviteModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.inviteContent}>
              <View style={styles.inviteIconContainer}>
                <LinearGradient
                  colors={colors.gradients.primary}
                  style={styles.inviteIconGradient}
                >
                  <Ionicons name="heart" size={48} color={colors.text.white} />
                </LinearGradient>
              </View>
              
              <Text style={styles.inviteTitle}>Share the Love!</Text>
              <Text style={styles.inviteDescription}>
                Invite your partner to join FunTogether and start building amazing memories together.
              </Text>
              
              <View style={styles.inviteFeatures}>
                <View style={styles.inviteFeature}>
                  <Ionicons name="camera" size={20} color={colors.primary[500]} />
                  <Text style={styles.inviteFeatureText}>Share memories</Text>
                </View>
                <View style={styles.inviteFeature}>
                  <Ionicons name="game-controller" size={20} color={colors.secondary[500]} />
                  <Text style={styles.inviteFeatureText}>Play games together</Text>
                </View>
                <View style={styles.inviteFeature}>
                  <Ionicons name="trophy" size={20} color={colors.accent[500]} />
                  <Text style={styles.inviteFeatureText}>Complete challenges</Text>
                </View>
                <View style={styles.inviteFeature}>
                  <Ionicons name="chatbubbles" size={20} color={colors.info} />
                  <Text style={styles.inviteFeatureText}>Chat & connect</Text>
                </View>
              </View>
              
              <View style={styles.inviteCodeSection}>
                <Text style={styles.inviteCodeLabel}>Your Invite Code:</Text>
                <View style={styles.inviteCodeContainer}>
                  <Text style={styles.inviteCode}>{user?.id?.substring(0, 8)?.toUpperCase() || 'LOVE2024'}</Text>
                </View>
                <Text style={styles.inviteCodeHint}>Your partner can use this code to connect with you</Text>
              </View>
            </View>
            
            <View style={styles.inviteModalFooter}>
              <TouchableOpacity 
                style={[styles.editModalButton, styles.cancelButton]} 
                onPress={() => setShowInviteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Maybe Later</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.editModalButton, styles.saveButton]} 
                onPress={handleSendInvitation}
              >
                <Ionicons name="share" size={20} color={colors.text.white} style={{ marginRight: 8 }} />
                <Text style={styles.saveButtonText}>Send Invite</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  sectionTabs: {
    flexDirection: 'row',
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  sectionTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  activeSectionTab: {
    backgroundColor: colors.primary[500],
  },
  sectionTabText: {
    marginLeft: spacing.xs,
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  activeSectionTabText: {
    color: colors.text.white,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.xl,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accent[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text.white,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: typography.fontSize.md,
    color: colors.text.white,
    opacity: 0.8,
    marginBottom: 4,
  },
  partnerInfo: {
    fontSize: typography.fontSize.sm,
    color: colors.text.white,
    opacity: 0.9,
  },
  editButton: {
    padding: spacing.md,
  },
  statsContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: -spacing.lg,
  },
  statsCard: {
    marginBottom: spacing.md,
  },
  statsTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.primary[500],
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 4,
  },
  progressContainer: {
    marginTop: spacing.md,
  },
  progressLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  activityCard: {
    marginBottom: spacing.md,
  },
  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    marginBottom: spacing.md,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  activityText: {
    flex: 1,
  },
  activityNumber: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
  },
  activityLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  quickActionsCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: spacing.md,
  },
  quickActionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: '500',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  badgesCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  badgesSubtitle: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeWrapper: {
    width: '48%',
    marginBottom: spacing.md,
  },
  badgeItem: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.accent[200],
  },
  lockedBadge: {
    borderColor: colors.border.light,
    opacity: 0.6,
  },
  badgeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  lockedBadgeIcon: {
    backgroundColor: colors.background.primary,
  },
  badgeTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  lockedBadgeTitle: {
    color: colors.text.light,
  },
  badgeDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  lockedBadgeDescription: {
    color: colors.text.light,
  },
  unlockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unlockedText: {
    fontSize: typography.fontSize.xs,
    color: colors.success,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  settingCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  premiumSettingIcon: {
    backgroundColor: colors.accent[100],
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  premiumIcon: {
    marginLeft: spacing.xs,
  },
  settingDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  // Edit Profile Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  editModal: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    maxHeight: '80%',
    flexDirection: 'column',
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
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  editModalContent: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  editScrollContent: {
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xl,
  },
  editModalFooter: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.card,
    gap: spacing.md,
  },
  editField: {
    marginBottom: spacing.lg,
  },
  editLabel: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  editInput: {
    borderWidth: 1,
    borderColor: colors.border.medium,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  editModalButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.medium,
  },
  saveButton: {
    backgroundColor: colors.primary[500],
  },
  cancelButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  saveButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.white,
  },
  // Partner Settings Specific Styles
  relationshipOptions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  relationshipOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.medium,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.secondary,
  },
  selectedRelationshipOption: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[100],
  },
  relationshipText: {
    marginLeft: spacing.xs,
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  selectedRelationshipText: {
    color: colors.primary[500],
    fontWeight: '600',
  },
  settingsSection: {
    marginTop: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  settingRowInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingRowText: {
    marginLeft: spacing.sm,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    fontWeight: '500',
  },
  // Avatar and Profile Picture Styles
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  profilePictureSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  profilePicturePreview: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border.light,
  },
  profilePictureImage: {
    width: 76,
    height: 76,
    borderRadius: 38,
  },
  changePictureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[100],
    borderWidth: 1,
    borderColor: colors.primary[300],
  },
  changePictureText: {
    marginLeft: spacing.xs,
    fontSize: typography.fontSize.md,
    color: colors.primary[500],
    fontWeight: '600',
  },
  // Invite Modal Styles
  inviteModal: {
    backgroundColor: colors.background.card,
    marginHorizontal: spacing.lg,
    marginVertical: 'auto',
    borderRadius: borderRadius.lg,
    maxHeight: '80%',
    flexDirection: 'column',
  },
  inviteContent: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  inviteIconContainer: {
    marginBottom: spacing.lg,
  },
  inviteIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  inviteDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  inviteFeatures: {
    width: '100%',
    marginBottom: spacing.xl,
  },
  inviteFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  inviteFeatureText: {
    marginLeft: spacing.md,
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    fontWeight: '500',
  },
  inviteCodeSection: {
    width: '100%',
    alignItems: 'center',
  },
  inviteCodeLabel: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  inviteCodeContainer: {
    backgroundColor: colors.primary[100],
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.primary[300],
    marginBottom: spacing.sm,
  },
  inviteCode: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[600],
    letterSpacing: 2,
  },
  inviteCodeHint: {
    fontSize: typography.fontSize.sm,
    color: colors.text.light,
    textAlign: 'center',
  },
  inviteModalFooter: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    backgroundColor: colors.background.card,
    gap: spacing.md,
  },
});

export default ProfileScreen;