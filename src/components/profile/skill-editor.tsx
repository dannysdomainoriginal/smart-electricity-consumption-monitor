import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { IconButton } from './icon-button';
import { colors, radius } from './profile-theme';

type SkillEditorProps = {
  initialName: string;
  // Returns an error message to show, or null when the save went through.
  onSave: (name: string) => string | null;
  onCancel: () => void;
};

export function SkillEditor({ initialName, onSave, onCancel }: SkillEditorProps) {
  const [draft, setDraft] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const canSave = draft.trim().length > 0;

  const handleChangeText = (text: string) => {
    setDraft(text);
    if (error) setError(null);
  };

  const handleSave = () => {
    const result = onSave(draft);
    if (result) setError(result);
  };

  return (
    <View style={styles.editor}>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, error ? styles.inputError : null]}
          value={draft}
          onChangeText={handleChangeText}
          onSubmitEditing={handleSave}
          selectionColor={colors.accent}
          returnKeyType="done"
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus
          selectTextOnFocus
          accessibilityLabel="Edit skill name"
        />
        <IconButton
          glyph="✓"
          label="Save skill name"
          variant="primary"
          onPress={handleSave}
          disabled={!canSave}
        />
        <IconButton glyph="✕" label="Cancel editing" onPress={onCancel} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  editor: {
    flex: 1,
    minWidth: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: radius.sm,
  },
  inputError: {
    borderColor: colors.danger,
  },
  error: {
    marginTop: 6,
    marginLeft: 2,
    fontSize: 13,
    color: colors.danger,
  },
});
