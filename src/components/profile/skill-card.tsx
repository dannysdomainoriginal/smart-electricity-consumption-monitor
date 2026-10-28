import { StyleSheet, Text, View } from 'react-native';

import { IconButton } from './icon-button';
import { colors, radius } from './profile-theme';
import { SkillEditor } from './skill-editor';

type SkillCardProps = {
  name: string;
  position: number;
  isEditing: boolean;
  onStartEdit: () => void;
  onDelete: () => void;
  onSave: (name: string) => string | null;
  onCancel: () => void;
};

export function SkillCard({
  name,
  position,
  isEditing,
  onStartEdit,
  onDelete,
  onSave,
  onCancel,
}: SkillCardProps) {
  return (
    <View style={[styles.card, isEditing && styles.cardEditing]}>
      <View style={[styles.badge, isEditing && styles.badgeEditing]}>
        <Text style={styles.badgeText}>{position}</Text>
      </View>

      {isEditing ? (
        <SkillEditor initialName={name} onSave={onSave} onCancel={onCancel} />
      ) : (
        <>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <IconButton glyph="✎" label={`Edit ${name}`} onPress={onStartEdit} />
          <IconButton glyph="✕" label={`Remove ${name}`} variant="danger" onPress={onDelete} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 12,
    shadowColor: '#16213A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardEditing: {
    alignItems: 'flex-start',
    borderColor: colors.accent,
  },
  badge: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
    flexShrink: 0,
  },
  badgeEditing: {
    marginTop: 2,
  },
  badgeText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.accent,
  },
  name: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
});
