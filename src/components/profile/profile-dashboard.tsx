import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ProfileCard } from './profile-card';
import { CONTENT_MAX_WIDTH, colors, radius } from './profile-theme';
import { SkillCard } from './skill-card';
import { SkillInput } from './skill-input';

type Skill = {
  id: string;
  name: string;
};

const PROFILE = {
  imageUri: 'https://i.pravatar.cc/300?img=47',
  name: 'Charles Daniel',
  bio: 'Aspiring software entrepreneur',
};

const INITIAL_SKILLS: Skill[] = [
  { id: 'skill-1', name: 'React Native' },
  { id: 'skill-2', name: 'TypeScript' },
  { id: 'skill-3', name: 'Expo Router' },
];

const isSameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const animateLayout = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

export default function ProfileDashboard() {
  const [skills, setSkills] = useState<Skill[]>(INITIAL_SKILLS);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const nextId = useRef(INITIAL_SKILLS.length);
  const listRef = useRef<FlatList<Skill>>(null);

  const handleChangeText = (text: string) => {
    setDraft(text);
    if (error) setError(null);
  };

  const handleAddSkill = () => {
    const name = draft.trim();
    if (!name) return;

    if (skills.some((skill) => isSameName(skill.name, name))) {
      setError(`"${name}" is already on your list.`);
      return;
    }

    nextId.current += 1;
    animateLayout();
    setSkills((current) => [...current, { id: `skill-${nextId.current}`, name }]);
    setDraft('');
    setError(null);
  };

  const handleDeleteSkill = (id: string) => {
    animateLayout();
    setSkills((current) => current.filter((skill) => skill.id !== id));
    if (editingId === id) setEditingId(null);
  };

  // Only one card is editable at a time: starting a new edit closes the previous one.
  const handleStartEdit = (id: string, index: number) => {
    setEditingId(id);
    // Bring the card up so the keyboard doesn't cover it.
    setTimeout(() => {
      listRef.current?.scrollToIndex({ index, viewPosition: 0.15, animated: true });
    }, 120);
  };

  const handleCancelEdit = () => setEditingId(null);

  // Returns an error message for the editor to show, or null on success.
  const handleSaveEdit = (id: string, rawName: string): string | null => {
    const name = rawName.trim();
    if (!name) return "Skill name can't be empty.";

    if (skills.some((skill) => skill.id !== id && isSameName(skill.name, name))) {
      return `"${name}" is already on your list.`;
    }

    animateLayout();
    setSkills((current) => current.map((skill) => (skill.id === id ? { ...skill, name } : skill)));
    setEditingId(null);
    return null;
  };

  const header = (
    <View style={styles.column}>
      <ProfileCard imageUri={PROFILE.imageUri} name={PROFILE.name} bio={PROFILE.bio} />
      <SkillInput
        value={draft}
        error={error}
        onChangeText={handleChangeText}
        onAdd={handleAddSkill}
      />
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Skills</Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{skills.length}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        ref={listRef}
        data={skills}
        extraData={editingId}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={[styles.column, styles.item]}>
            <SkillCard
              name={item.name}
              position={index + 1}
              isEditing={editingId === item.id}
              onStartEdit={() => handleStartEdit(item.id, index)}
              onDelete={() => handleDeleteSkill(item.id)}
              onSave={(name) => handleSaveEdit(item.id, name)}
              onCancel={handleCancelEdit}
            />
          </View>
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={styles.column}>
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No skills yet. Type one above and tap Add Skill.</Text>
            </View>
          </View>
        }
        onScrollToIndexFailed={() => {}}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        alwaysBounceHorizontal={false}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    flex: 1,
  },
  // No alignItems here: children stretch to the screen width by default.
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
  },
  // Every block (header, each skill, empty state) sits in this column.
  // It fills the width on phones and caps + centers itself on larger screens.
  column: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  item: {
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 28,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  countPill: {
    minWidth: 26,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    backgroundColor: colors.accentSoft,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
  emptyBox: {
    alignItems: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
    textAlign: 'center',
  },
});
