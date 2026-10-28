import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { colors, radius } from './profile-theme';

type IconButtonVariant = 'neutral' | 'danger' | 'primary';

type IconButtonProps = {
  glyph: string;
  label: string;
  onPress: () => void;
  variant?: IconButtonVariant;
  disabled?: boolean;
};

export function IconButton({
  glyph,
  label,
  onPress,
  variant = 'neutral',
  disabled = false,
}: IconButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      hitSlop={{ top: 6, bottom: 6, left: 3, right: 3 }}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.glyph, styles[`${variant}Glyph`]]}>{glyph}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  glyph: {
    fontSize: 15,
    lineHeight: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  neutral: {
    backgroundColor: colors.background,
  },
  neutralGlyph: {
    color: colors.inkMuted,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
  },
  dangerGlyph: {
    color: colors.danger,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  primaryGlyph: {
    color: colors.onAccent,
  },
  disabled: {
    opacity: 0.4,
  },
});
