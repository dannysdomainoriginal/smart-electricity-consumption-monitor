import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const periods = ["Day", "Week", "Month"] as const;
type Period = (typeof periods)[number];

const usageByPeriod: Record<
  Period,
  { amount: string; cost: string; bars: number[]; labels: string[] }
> = {
  Day: {
    amount: "12.6",
    cost: "1,890",
    bars: [30, 45, 37, 66, 52, 82, 62, 100, 72, 54, 68, 43],
    labels: ["6am", "9am", "12pm", "3pm", "6pm", "9pm"],
  },
  Week: {
    amount: "84.2",
    cost: "12,630",
    bars: [55, 76, 48, 92, 63, 100, 70],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  Month: {
    amount: "326.8",
    cost: "49,020",
    bars: [62, 74, 56, 88, 70, 100, 68, 83, 61, 76, 92, 69],
    labels: ["1", "5", "10", "15", "20", "25", "30"],
  },
};

const appliances = [
  {
    name: "Air conditioner",
    detail: "Running now · Living room",
    usage: "4.8",
    share: 78,
    color: "#e79b47",
  },
  {
    name: "Water heater",
    detail: "Used 2 hours ago · Bathroom",
    usage: "3.2",
    share: 54,
    color: "#e2bf53",
  },
  {
    name: "Refrigerator",
    detail: "Running · Kitchen",
    usage: "2.1",
    share: 36,
    color: "#72a99a",
  },
];

export default function Index() {
  const [period, setPeriod] = useState<Period>("Day");
  const usage = usageByPeriod[period];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>SMART ENERGY</Text>
            <Text style={styles.title}>Good morning</Text>
            <Text style={styles.subtitle}>
              Here&apos;s your electricity at a glance.
            </Text>
          </View>
          <View style={styles.meterBadge}>
            <Text style={styles.meterIcon}>ϟ</Text>
          </View>
        </View>

        <View style={styles.connectionRow}>
          <View style={styles.connectionDot} />
          <Text style={styles.connectionText}>Meter connected</Text>
          <Text style={styles.connectionTime}>Updated just now</Text>
        </View>

        <View style={styles.powerCard}>
          <View style={styles.powerTopRow}>
            <Text style={styles.cardLabel}>LIVE POWER DRAW</Text>
            <View style={styles.liveTag}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          <View style={styles.powerValueRow}>
            <Text style={styles.powerValue}>1.84</Text>
            <Text style={styles.powerUnit}>kW</Text>
          </View>
          <View style={styles.powerDivider} />
          <View style={styles.powerFooter}>
            <Text style={styles.powerFooterText}>Typical home load</Text>
            <Text style={styles.powerFooterAccent}>↓ 12% from yesterday</Text>
          </View>
          <View style={styles.powerGlow} />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Your usage</Text>
          <Text style={styles.demoLabel}>SAMPLE DATA</Text>
        </View>
        <View style={styles.periodSelector}>
          {periods.map((item) => (
            <Pressable
              key={item}
              onPress={() => setPeriod(item)}
              style={[
                styles.periodButton,
                period === item && styles.periodButtonActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: period === item }}
            >
              <Text
                style={[
                  styles.periodText,
                  period === item && styles.periodTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.usageSummary}>
          <View>
            <Text style={styles.metricLabel}>ENERGY USED</Text>
            <Text style={styles.metricValue}>
              {usage.amount}
              <Text style={styles.metricUnit}> kWh</Text>
            </Text>
          </View>
          <View style={styles.metricDivider} />
          <View>
            <Text style={styles.metricLabel}>EST. COST</Text>
            <Text style={styles.costValue}>
              <Text style={styles.naira}>₦</Text>
              {usage.cost}
            </Text>
          </View>
        </View>

        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Consumption</Text>
            <Text style={styles.chartUnit}>kWh</Text>
          </View>
          <View style={styles.chart}>
            {usage.bars.map((height, index) => (
              <View key={`${period}-${index}`} style={styles.barSlot}>
                <View
                  style={[
                    styles.bar,
                    { height: `${height}%` },
                    height === Math.max(...usage.bars) && styles.barPeak,
                  ]}
                />
              </View>
            ))}
          </View>
          <View style={styles.chartLabels}>
            {usage.labels.map((label) => (
              <Text key={label} style={styles.chartLabel}>
                {label}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.applianceHeading}>
          <View>
            <Text style={styles.sectionTitle}>Top appliances</Text>
            <Text style={styles.sectionHint}>Biggest energy users today</Text>
          </View>
          <Text style={styles.seeAll}>DETAILS ↗</Text>
        </View>
        <View style={styles.applianceList}>
          {appliances.map((appliance, index) => (
            <View
              key={appliance.name}
              style={[styles.applianceRow, index > 0 && styles.applianceBorder]}
            >
              <View
                style={[
                  styles.applianceMark,
                  { backgroundColor: appliance.color },
                ]}
              />
              <View style={styles.applianceInfo}>
                <Text style={styles.applianceName}>{appliance.name}</Text>
                <Text style={styles.applianceDetail}>{appliance.detail}</Text>
                <View style={styles.usageTrack}>
                  <View
                    style={[
                      styles.usageFill,
                      {
                        width: `${appliance.share}%`,
                        backgroundColor: appliance.color,
                      },
                    ]}
                  />
                </View>
              </View>
              <View style={styles.applianceAmount}>
                <Text style={styles.applianceValue}>{appliance.usage}</Text>
                <Text style={styles.applianceUnit}>kWh</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.footnote}>
          Demo readings shown. Connect a compatible meter for real-time
          monitoring.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f3f5f2",
  },
  container: {
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  eyebrow: {
    color: "#718078",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 7,
  },
  title: { color: "#173c35", fontSize: 27, fontWeight: "700" },
  subtitle: { color: "#78827d", fontSize: 13, marginTop: 5 },
  meterBadge: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#d8e6d9",
    alignItems: "center",
    justifyContent: "center",
  },
  meterIcon: { color: "#356b58", fontSize: 28, fontWeight: "700" },
  connectionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  connectionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4ca77c",
    marginRight: 7,
  },
  connectionText: { color: "#3e6654", fontSize: 12, fontWeight: "600" },
  connectionTime: { color: "#98a19b", fontSize: 11, marginLeft: "auto" },
  powerCard: {
    backgroundColor: "#173f37",
    borderRadius: 16,
    padding: 20,
    overflow: "hidden",
    marginBottom: 24,
  },
  powerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: {
    color: "#b3c9bf",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.3,
  },
  liveTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#2c594d",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#a5e0a9" },
  liveText: {
    color: "#d6f0d7",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  powerValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 10,
  },
  powerValue: {
    color: "#f5f7e9",
    fontSize: 48,
    fontWeight: "600",
    letterSpacing: 0,
  },
  powerUnit: {
    color: "#b9d1c4",
    fontSize: 17,
    fontWeight: "500",
    marginLeft: 8,
  },
  powerDivider: {
    height: 1,
    backgroundColor: "#42685b",
    marginTop: 9,
    marginBottom: 12,
  },
  powerFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  powerFooterText: { color: "#b3c9bf", fontSize: 11 },
  powerFooterAccent: { color: "#c2e69b", fontSize: 11, fontWeight: "600" },
  powerGlow: {
    position: "absolute",
    right: -44,
    top: -70,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#255447",
    opacity: 0.45,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: { color: "#233b33", fontSize: 17, fontWeight: "700" },
  demoLabel: {
    color: "#8c978f",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#e7ebe6",
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
  },
  periodButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: "#fff",
    shadowColor: "#1c362d",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  periodText: { color: "#7b8780", fontSize: 12, fontWeight: "600" },
  periodTextActive: { color: "#244e3e" },
  usageSummary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 17,
    marginBottom: 10,
  },
  metricLabel: {
    color: "#89948d",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  metricValue: { color: "#263b33", fontSize: 23, fontWeight: "700" },
  metricUnit: { color: "#748078", fontSize: 12, fontWeight: "500" },
  metricDivider: {
    width: 1,
    height: 38,
    backgroundColor: "#e6eae5",
    marginHorizontal: 20,
  },
  costValue: { color: "#263b33", fontSize: 21, fontWeight: "700" },
  naira: { color: "#658271", fontSize: 15, fontWeight: "600" },
  chartCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 25,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  chartTitle: { color: "#30443a", fontSize: 12, fontWeight: "700" },
  chartUnit: { color: "#9aa39d", fontSize: 10 },
  chart: {
    height: 92,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#edf0ec",
    paddingBottom: 1,
  },
  barSlot: { flex: 1, height: "100%", justifyContent: "flex-end" },
  bar: {
    width: "100%",
    minHeight: 5,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: "#b8d1bd",
  },
  barPeak: { backgroundColor: "#4d8c6b" },
  chartLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  chartLabel: { color: "#a0a9a2", fontSize: 9 },
  applianceHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionHint: { color: "#88948d", fontSize: 11, marginTop: 4 },
  seeAll: {
    color: "#548069",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  applianceList: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 15,
  },
  applianceRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  applianceBorder: { borderTopWidth: 1, borderTopColor: "#edf0ed" },
  applianceMark: { width: 9, height: 38, borderRadius: 5, marginRight: 12 },
  applianceInfo: { flex: 1 },
  applianceName: { color: "#304139", fontSize: 12, fontWeight: "700" },
  applianceDetail: { color: "#919b94", fontSize: 10, marginTop: 3 },
  usageTrack: {
    height: 3,
    backgroundColor: "#eff1ee",
    borderRadius: 2,
    marginTop: 8,
    overflow: "hidden",
  },
  usageFill: { height: "100%", borderRadius: 2 },
  applianceAmount: { minWidth: 48, alignItems: "flex-end", marginLeft: 10 },
  applianceValue: { color: "#31453a", fontSize: 14, fontWeight: "700" },
  applianceUnit: { color: "#929c95", fontSize: 9, marginTop: 2 },
  footnote: {
    color: "#9aa39c",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
    marginTop: 15,
    paddingHorizontal: 14,
  },
});
