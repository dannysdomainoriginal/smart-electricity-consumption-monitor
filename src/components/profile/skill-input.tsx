import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { colors, radius } from './profile-theme';

type SkillInputProps = {
  value: string;
  error?: string | null;
  onChangeText: (text: string) => void;
  onAdd: () => void;
};

export function SkillInput({ value, error, onChangeText, onAdd }: SkillInputProps) {
  const [focused, setFocused] = useState(false);
  const canAdd = value.trim().length > 0;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.field, focused && styles.fieldFocused, error ? styles.fieldError : null]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onAdd}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Add a skill, e.g. Node.js"
          placeholderTextColor={colors.inkMuted}
          selectionColor={colors.accent}
          returnKeyType="done"
          submitBehavior="submit"
          autoCapitalize="words"
          autoCorrect={false}
          accessibilityLabel="New skill name"
        />
        <TouchableOpacity
          style={[styles.button, !canAdd && styles.buttonDisabled]}
          onPress={onAdd}
          disabled={!canAdd}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Add Skill"
        >
          <Text style={styles.buttonText}>Add Skill</Text>
        </TouchableOpacity>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'stretch',
    marginTop: 20,
  },
  // One rounded field holding the input and the button, so the input
  // takes all the leftover width and the button sits inside it.
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    minHeight: 58,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
  },
  fieldFocused: {
    borderColor: colors.accent,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
    paddingRight: 8,
    fontSize: 16,
    color: colors.ink,
  },
  button: {
    flexShrink: 0,
    justifyContent: 'center',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 18,
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: colors.onAccent,
    fontSize: 15,
    fontWeight: '600',
  },
  error: {
    marginTop: 8,
    marginLeft: 4,
    fontSize: 13,
    color: colors.danger,
  },
});
