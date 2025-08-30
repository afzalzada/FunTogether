import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { ProgressBar } from '../components/ProgressBar';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { GrowthSuggestion } from '../types';
import { aiGeneratedGrowthSuggestions } from '../services/sampleData';

const GrowthScreen: React.FC = () => {
  const { user } = useUser();
  const [suggestions] = useState<GrowthSuggestion[]>(aiGeneratedGrowthSuggestions);
  const [selectedTab, setSelectedTab] = useState<'received' | 'sent' | 'progress'>('received');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSuggestion, setNewSuggestion] = useState({
    category: 'communication' as const,
    title: '',
    description: '',
    suggestion: '',
    priority: 'medium' as const,
    isAnonymous: false,
  });

  const tabs = [
    { id: 'received', label: 'For Me', icon: 'arrow-down-circle' },
    { id: 'sent', label: 'For Partner', icon: 'arrow-up-circle' },
    { id: 'progress', label: 'Progress', icon: 'trending-up' },
  ];

  const categories = [
    { id: 'health', label: 'Health & Fitness', icon: 'fitness', color: '#059669', bgColor: '#A7F3D0' },
    { id: 'communication', label: 'Communication', icon: 'chatbubbles', color: '#2563EB', bgColor: '#BFDBFE' },
    { id: 'habits', label: 'Daily Habits', icon: 'repeat', color: '#7C3AED', bgColor: '#E9D5FF' },
    { id: 'skills', label: 'New Skills', icon: 'school', color: '#EA580C', bgColor: '#FED7AA' },
    { id: 'mindset', label: 'Mindset', icon: 'bulb', color: '#EC4899', bgColor: '#FBCFE8' },
    { id: 'relationship', label: 'Relationship', icon: 'heart', color: '#7C3AED', bgColor: '#E9D5FF' },
  ];

  const priorities = {
    low: { color: colors.success, label: 'Low Priority', icon: 'arrow-down' },
    medium: { color: colors.accent[500], label: 'Medium Priority', icon: 'remove' },
    high: { color: colors.error, label: 'High Priority', icon: 'arrow-up' },
  };

  const getFilteredSuggestions = () => {
    switch (selectedTab) {
      case 'received':
        return suggestions.filter(s => s.toUserId === user?.id);
      case 'sent':
        return suggestions.filter(s => s.fromUserId === user?.id);
      case 'progress':
        return suggestions.filter(s => s.status === 'working_on' || s.status === 'completed');
      default:
        return suggestions;
    }
  };

  const handleResponse = (suggestionId: string, status: 'acknowledged' | 'working_on' | 'dismissed') => {
    Alert.alert('Response Sent', `Your response has been recorded.`);
  };

  const handleAddSuggestion = () => {
    if (!newSuggestion.title.trim() || !newSuggestion.suggestion.trim()) {
      Alert.alert('Missing Information', 'Please fill in the title and suggestion.');
      return;
    }
    Alert.alert('Suggestion Sent', 'Your growth suggestion has been sent to your partner!');
    setShowAddModal(false);
    setNewSuggestion({
      category: 'communication',
      title: '',
      description: '',
      suggestion: '',
      priority: 'medium',
      isAnonymous: false,
    });
  };

  const getCategoryInfo = (categoryId: string) => {
    return categories.find(c => c.id === categoryId) || categories[0];
  };

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, selectedTab === tab.id && styles.activeTab]}
            onPress={() => setSelectedTab(tab.id as any)}
          >
            <Ionicons
              name={tab.icon as any}
              size={18}
              color={selectedTab === tab.id ? colors.text.white : colors.text.secondary}
            />
            <Text style={[styles.tabText, selectedTab === tab.id && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        {/* Add Suggestion Button */}
        {selectedTab === 'sent' && (
          <Card style={styles.addSuggestionCard}>
            <CustomButton
              title="+ Add New Suggestion"
              onPress={() => setShowAddModal(true)}
              icon="add"
              gradient
            />
          </Card>
        )}

        {/* Suggestions List */}
        {getFilteredSuggestions().map((suggestion, index) => {
          const categoryInfo = getCategoryInfo(suggestion.category);
          const priorityInfo = priorities[suggestion.priority];

          return (
            <Animatable.View key={suggestion.id} animation="fadeInUp" delay={index * 100}>
              <Card style={styles.suggestionCard}>
                <View style={styles.suggestionHeader}>
                  <View style={styles.suggestionMeta}>
                    <View style={[styles.categoryBadge, { backgroundColor: categoryInfo.bgColor }]}>
                      <View style={styles.iconContainer}>
                        <Ionicons name={categoryInfo.icon as any} size={16} color={categoryInfo.color} />
                      </View>
                      <Text style={[styles.categoryText, { color: categoryInfo.color }]}>
                        {categoryInfo.label}
                      </Text>
                    </View>
                    <View style={[styles.priorityBadge, { backgroundColor: `${priorityInfo.color}20` }]}>
                      <Ionicons name={priorityInfo.icon as any} size={12} color={priorityInfo.color} />
                      <Text style={[styles.priorityText, { color: priorityInfo.color }]}>
                        {priorityInfo.label}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
                <Text style={styles.suggestionText}>{suggestion.suggestion}</Text>

                {suggestion.progress !== undefined && (
                  <View style={styles.progressContainer}>
                    <Text style={styles.progressLabel}>Progress: {suggestion.progress}%</Text>
                    <ProgressBar progress={suggestion.progress / 100} animated />
                  </View>
                )}

                {suggestion.response && (
                  <View style={styles.responseContainer}>
                    <Ionicons name="chatbubble" size={16} color={colors.secondary[500]} />
                    <Text style={styles.responseText}>{suggestion.response}</Text>
                  </View>
                )}

                <View style={styles.suggestionActions}>
                  <Text style={styles.statusText}>Status: {suggestion.status.replace('_', ' ')}</Text>
                  {suggestion.status === 'pending' && selectedTab === 'received' && (
                    <View style={styles.actionButtons}>
                      <CustomButton
                        title="Accept"
                        size="sm"
                        onPress={() => handleResponse(suggestion.id, 'acknowledged')}
                      />
                      <CustomButton
                        title="Start Working"
                        size="sm"
                        variant="secondary"
                        onPress={() => handleResponse(suggestion.id, 'working_on')}
                      />
                    </View>
                  )}
                </View>
              </Card>
            </Animatable.View>
          );
        })}
      </ScrollView>

      {/* Add Suggestion Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.addModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Growth Suggestion</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalContent}
              contentContainerStyle={styles.scrollModalContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.categorySelector}>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryOption,
                      { backgroundColor: category.bgColor },
                      newSuggestion.category === category.id && styles.selectedCategory,
                    ]}
                    onPress={() => setNewSuggestion(prev => ({ ...prev, category: category.id as any }))}
                  >
                    <View style={styles.categoryIconContainer}>
                      <Ionicons name={category.icon as any} size={20} color={category.color} />
                    </View>
                    <Text style={[styles.categoryOptionText, { color: category.color }]}>{category.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Title</Text>
              <TextInput
                style={styles.textInput}
                value={newSuggestion.title}
                onChangeText={(text) => setNewSuggestion(prev => ({ ...prev, title: text }))}
                placeholder="Brief title for the suggestion"
              />

              <Text style={styles.fieldLabel}>Suggestion</Text>
              <TextInput
                style={[styles.textInput, styles.multilineInput]}
                value={newSuggestion.suggestion}
                onChangeText={(text) => setNewSuggestion(prev => ({ ...prev, suggestion: text }))}
                placeholder="Your thoughtful suggestion..."
                multiline
                numberOfLines={4}
              />
            </ScrollView>
            
            {/* Fixed button at bottom */}
            <View style={styles.modalFooter}>
              <CustomButton
                title="Send Suggestion"
                onPress={handleAddSuggestion}
                style={styles.sendButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.secondary },
  tabsContainer: { flexDirection: 'row', backgroundColor: colors.background.primary, borderBottomWidth: 1, borderBottomColor: colors.border.light },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md },
  activeTab: { backgroundColor: colors.primary[500] },
  tabText: { marginLeft: spacing.xs, fontSize: typography.fontSize.sm, fontWeight: '500', color: colors.text.secondary },
  activeTabText: { color: colors.text.white },
  scrollContainer: { flex: 1 },
  scrollContent: { paddingVertical: spacing.md },
  addSuggestionCard: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  suggestionCard: { marginHorizontal: spacing.lg, marginBottom: spacing.md },
  suggestionHeader: { marginBottom: spacing.md },
  suggestionMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: borderRadius.sm },
  iconContainer: { marginRight: spacing.xs },
  categoryText: { fontSize: typography.fontSize.xs, fontWeight: '600' },
  priorityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: borderRadius.sm },
  priorityText: { fontSize: typography.fontSize.xs, fontWeight: '600', marginLeft: spacing.xs },
  suggestionTitle: { fontSize: typography.fontSize.lg, fontWeight: '600', color: colors.text.primary, marginBottom: spacing.xs },
  suggestionDescription: { fontSize: typography.fontSize.md, color: colors.text.secondary, marginBottom: spacing.sm },
  suggestionText: { fontSize: typography.fontSize.md, color: colors.text.primary, lineHeight: 22, marginBottom: spacing.md },
  progressContainer: { marginBottom: spacing.md },
  progressLabel: { fontSize: typography.fontSize.sm, color: colors.text.secondary, marginBottom: spacing.sm },
  responseContainer: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.background.secondary, padding: spacing.md, borderRadius: borderRadius.md, marginBottom: spacing.md },
  responseText: { fontSize: typography.fontSize.sm, color: colors.text.primary, marginLeft: spacing.sm, flex: 1 },
  suggestionActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusText: { fontSize: typography.fontSize.sm, color: colors.text.secondary, textTransform: 'capitalize' },
  actionButtons: { flexDirection: 'row', gap: spacing.sm },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', padding: spacing.lg },
  addModal: { backgroundColor: colors.background.card, borderRadius: borderRadius.lg, maxHeight: '85%', flexDirection: 'column' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border.light },
  modalTitle: { fontSize: typography.fontSize.lg, fontWeight: '600', color: colors.text.primary },
  modalContent: { flex: 1, paddingHorizontal: spacing.lg },
  scrollModalContent: { paddingVertical: spacing.lg, paddingBottom: spacing.xl },
  modalFooter: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderTopWidth: 1, borderTopColor: colors.border.light, backgroundColor: colors.background.card },
  fieldLabel: { fontSize: typography.fontSize.md, fontWeight: '600', color: colors.text.primary, marginBottom: spacing.sm },
  categorySelector: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.lg },
  categoryOption: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginRight: spacing.sm, marginBottom: spacing.sm, borderRadius: borderRadius.md },
  categoryIconContainer: { marginRight: spacing.xs },
  selectedCategory: { borderWidth: 2, borderColor: colors.primary[500] },
  categoryOptionText: { fontSize: typography.fontSize.sm, fontWeight: '500' },
  textInput: { borderWidth: 1, borderColor: colors.border.medium, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, fontSize: typography.fontSize.md, color: colors.text.primary, marginBottom: spacing.lg },
  multilineInput: { height: 100, textAlignVertical: 'top' },
  sendButton: { width: '100%' },
});

export default GrowthScreen;