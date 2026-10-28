import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ProfileDashboard from "@/components/profile/profile-dashboard";
import { colors } from "@/components/profile/profile-theme";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ProfileDashboard />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
