import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from './profile-theme';

type ProfileCardProps = {
  imageUri: string;
  name: string;
  bio: string;
};

const AVATAR_SIZE = 104;
const BANNER_HEIGHT = 96;

export function ProfileCard({ imageUri, name, bio }: ProfileCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.banner}>
        <View style={styles.bannerCircleLarge} />
        <View style={styles.bannerCircleSmall} />
      </View>

      <View style={styles.body}>
        <Image
          source={{ uri: imageUri }}
          style={styles.avatar}
          accessibilityLabel={`Profile photo of ${name}`}
        />
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.bio}>{bio}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: '#16213A',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  banner: {
    height: BANNER_HEIGHT,
    backgroundColor: colors.accent,
    overflow: 'hidden',
  },
  bannerCircleLarge: {
    position: 'absolute',
    right: -40,
    top: -60,
    width: 190,
    height: 190,
    borderRadius: radius.pill,
    backgroundColor: colors.onAccentMuted,
  },
  bannerCircleSmall: {
    position: 'absolute',
    left: -24,
    bottom: -48,
    width: 110,
    height: 110,
    borderRadius: radius.pill,
    backgroundColor: colors.accentDeep,
    opacity: 0.5,
  },
  body: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 28,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.surface,
    backgroundColor: colors.accentSoft,
    marginTop: -(AVATAR_SIZE / 2),
    marginBottom: 14,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.ink,
    textAlign: 'center',
  },
  bio: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
    textAlign: 'center',
  },
});
