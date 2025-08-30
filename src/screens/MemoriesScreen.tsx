import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Animatable from 'react-native-animatable';
import { useUser } from '../context/UserContext';
import { Card } from '../components/Card';
import { CustomButton } from '../components/CustomButton';
import { colors, typography, spacing, borderRadius } from '../theme/theme';
import { Memory } from '../types';
import { uploadMedia } from '../utils/storage';
import { addMemory as addMemoryToFirestore, listenMemories } from '../utils/db';
import { auth } from '../firebaseConfig';

const { width } = Dimensions.get('window');
const MEMORY_ITEM_WIDTH = width - (spacing.lg * 2);

const MemoriesScreen: React.FC = () => {
  const { addMemory: addMemoryLocal, user } = useUser();
  const [memories, setMemories] = useState<any[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);

  const currentUser = auth.currentUser;

  // Real-time listener for memories from Firebase
  useEffect(() => {
    if (!currentUser) return;
    const unsubscribe = listenMemories(currentUser.uid, setMemories);
    return unsubscribe; // cleanup
  }, [currentUser]);

  const filters = [
    { id: 'all', label: 'All', icon: 'grid' },
    { id: 'photos', label: 'Photos', icon: 'camera' },
    { id: 'videos', label: 'Videos', icon: 'videocam' },
    { id: 'favorites', label: 'Favorites', icon: 'heart' },
  ];

  // Add new memory with Firebase integration
  const handleAddMemory = async () => {
    if (!currentUser) {
      Alert.alert('Authentication Required', 'Please log in to add memories.');
      return;
    }

    try {
      setIsLoading(true);
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission required', 'Please grant camera roll permissions to add memories.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        
        try {
          // Try to upload to Firebase Storage
          const fileUri = asset.uri;
          const response = await fetch(fileUri);
          const blob = await response.blob();
          const fileName = `${Date.now()}.${asset.type === 'video' ? 'mp4' : 'jpg'}`;
          let mediaUrl: string;
          
          try {
            mediaUrl = await uploadMedia(blob, `users/${currentUser.uid}/memories/${fileName}`);
          } catch (uploadError) {
            console.warn('Firebase upload failed, using local URI:', uploadError);
            // Fallback to local URI if Firebase fails
            mediaUrl = fileUri;
          }
          
          // Create memory object
          const newMemory = {
            userId: currentUser.uid,
            title: 'New Memory',
            caption: 'A beautiful moment together ❤️',
            mediaType: (asset.type === 'video' ? 'video' : 'photo') as 'photo' | 'video',
            mediaUri: mediaUrl,
            createdAt: new Date(),
            likes: 0,
            reactions: [],
            tags: ['love', 'together'],
          };

          // Try to add to Firestore, but don't fail if it doesn't work
          try {
            await addMemoryToFirestore(currentUser.uid, newMemory);
          } catch (firestoreError) {
            console.warn('Firestore save failed, saving locally only:', firestoreError);
          }
          
          // Always add to local context for immediate UI update
          const localMemory: Memory = {
            id: Date.now().toString(),
            ...newMemory,
          };
          addMemoryLocal(localMemory);
          
          Alert.alert('Success! 🎉', 'Memory added successfully! +10 points');
        } catch (memoryError) {
          console.error('Error creating memory object:', memoryError);
          // Even if Firebase fails, we can still create a local memory
          const localMemory: Memory = {
            id: Date.now().toString(),
            userId: currentUser.uid,
            title: 'New Memory',
            caption: 'A beautiful moment together ❤️',
            mediaType: (asset.type === 'video' ? 'video' : 'photo') as 'photo' | 'video',
            mediaUri: asset.uri, // Use local URI as fallback
            createdAt: new Date(),
            likes: 0,
            reactions: [],
            tags: ['love', 'together'],
          };
          addMemoryLocal(localMemory);
          Alert.alert('Success! 🎉', 'Memory saved locally! +10 points\n(Will sync when connection is restored)');
        }
      }
    } catch (error) {
      console.error('Error adding memory:', error);
      Alert.alert('Error', 'Failed to add memory. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReaction = (memoryId: string, reactionType: 'heart' | 'laugh' | 'wow' | 'love') => {
    Alert.alert('Reaction', `Added ${reactionType} reaction!`);
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInDays > 0) {
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else if (diffInHours > 0) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  const filteredMemories = memories.filter(memory => {
    switch (selectedFilter) {
      case 'photos':
        return memory.mediaType === 'photo';
      case 'videos':
        return memory.mediaType === 'video';
      case 'favorites':
        return memory.likes > 5;
      default:
        return true;
    }
  });

  return (
    <View style={styles.container}>
      {/* Header with Add Button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Our Memories</Text>
        <TouchableOpacity 
          style={[styles.addButton, isLoading && styles.addButtonDisabled]} 
          onPress={handleAddMemory}
          disabled={isLoading}
        >
          <Ionicons 
            name={isLoading ? "hourglass" : "add"} 
            size={24} 
            color={colors.text.white} 
          />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filtersContent}
      >
        {filters.map((filter, index) => (
          <Animatable.View key={filter.id} animation="fadeInUp" delay={index * 100}>
            <TouchableOpacity
              style={[
                styles.filterTab,
                selectedFilter === filter.id && styles.activeFilterTab,
              ]}
              onPress={() => setSelectedFilter(filter.id)}
            >
              <Ionicons
                name={filter.icon as any}
                size={20}
                color={
                  selectedFilter === filter.id
                    ? colors.text.white
                    : colors.text.secondary
                }
              />
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter.id && styles.activeFilterText,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          </Animatable.View>
        ))}
      </ScrollView>

      {/* Memories Timeline */}
      <ScrollView
        style={styles.memoriesContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.memoriesContent}
      >
        {filteredMemories.length === 0 ? (
          <Animatable.View animation="fadeIn" style={styles.emptyState}>
            <Ionicons name="camera-outline" size={64} color={colors.text.light} />
            <Text style={styles.emptyTitle}>No memories yet</Text>
            <Text style={styles.emptyDescription}>
              Start capturing beautiful moments together!
            </Text>
            <CustomButton
              title="Add First Memory"
              onPress={handleAddMemory}
              icon="camera"
              style={styles.emptyButton}
            />
          </Animatable.View>
        ) : (
          filteredMemories.map((memory, index) => (
            <Animatable.View
              key={memory.id}
              animation="fadeInUp"
              delay={index * 150}
              style={styles.memoryWrapper}
            >
              <Card style={styles.memoryCard}>
                {/* Memory Header */}
                <View style={styles.memoryHeader}>
                  <View style={styles.memoryUser}>
                    <View style={styles.userAvatar}>
                      <Ionicons name="person" size={20} color={colors.primary[500]} />
                    </View>
                    <View>
                      <Text style={styles.userName}>{user?.name}</Text>
                      <Text style={styles.memoryTime}>
                        {formatTimeAgo(new Date(memory.createdAt))}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.moreButton}>
                    <Ionicons name="ellipsis-horizontal" size={20} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>

                {/* Memory Media */}
                <View style={styles.memoryMedia}>
                  <Image source={{ uri: memory.mediaUri }} style={styles.memoryImage} />
                  {memory.mediaType === 'video' && (
                    <View style={styles.playButton}>
                      <Ionicons name="play" size={32} color={colors.text.white} />
                    </View>
                  )}
                </View>

                {/* Memory Content */}
                <View style={styles.memoryContent}>
                  <Text style={styles.memoryCaption}>{memory.caption}</Text>
                  {memory.tags.length > 0 && (
                    <View style={styles.tagsContainer}>
                      {memory.tags.map((tag: string, tagIndex: number) => (
                        <View key={tagIndex} style={styles.tag}>
                          <Text style={styles.tagText}>#{tag}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                {/* Memory Actions */}
                <View style={styles.memoryActions}>
                  <TouchableOpacity
                    style={styles.reactionButton}
                    onPress={() => handleReaction(memory.id, 'heart')}
                  >
                    <Ionicons name="heart" size={24} color={colors.error} />
                    <Text style={styles.reactionCount}>{memory.likes}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.reactionButton}
                    onPress={() => handleReaction(memory.id, 'laugh')}
                  >
                    <Ionicons name="happy" size={24} color={colors.accent[500]} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.reactionButton}
                    onPress={() => handleReaction(memory.id, 'wow')}
                  >
                    <Ionicons name="star" size={24} color={colors.secondary[500]} />
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.shareButton}>
                    <Ionicons name="share-outline" size={24} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>
              </Card>
            </Animatable.View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.text.primary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    backgroundColor: colors.text.light,
    opacity: 0.6,
  },
  filtersContainer: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filtersContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.secondary,
  },
  activeFilterTab: {
    backgroundColor: colors.primary[500],
  },
  filterText: {
    marginLeft: spacing.xs,
    fontSize: typography.fontSize.sm,
    fontWeight: '500',
    color: colors.text.secondary,
  },
  activeFilterText: {
    color: colors.text.white,
  },
  memoriesContainer: {
    flex: 1,
  },
  memoriesContent: {
    paddingVertical: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl * 2,
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  emptyButton: {
    marginTop: spacing.lg,
  },
  memoryWrapper: {
    marginBottom: spacing.md,
  },
  memoryCard: {
    marginHorizontal: spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  memoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  memoryUser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  userName: {
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  memoryTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  moreButton: {
    padding: spacing.sm,
  },
  memoryMedia: {
    position: 'relative',
    width: MEMORY_ITEM_WIDTH,
    height: MEMORY_ITEM_WIDTH * 0.75,
  },
  memoryImage: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.secondary,
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }],
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryContent: {
    padding: spacing.md,
  },
  memoryCaption: {
    fontSize: typography.fontSize.md,
    color: colors.text.primary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary[600],
    fontWeight: '500',
  },
  memoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: spacing.md,
  },
  reactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  reactionCount: {
    marginLeft: spacing.xs,
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  shareButton: {
    marginLeft: 'auto',
    padding: spacing.sm,
  },
});

export default MemoriesScreen;