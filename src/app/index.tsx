import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const periods = ["Day", "Week", "Month"] as const;
type Period = (typeof periods)[number];

const STORAGE_KEY = "smart-electricity-home-profile";
const defaultProfile: HomeProfile = { electricityRate: 150, appliances: [] };
const applianceColors = ["#e79b47", "#e2bf53", "#72a99a", "#7b91c5", "#c47fa0"];
const daysByPeriod: Record<Period, number> = { Day: 1, Week: 7, Month: 30 };

type Appliance = {
  id: string;
  name: string;
  watts: number;
  hoursPerDay: number;
  quantity: number;
};

type HomeProfile = {
  electricityRate: number;
  appliances: Appliance[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseProfile(value: string): HomeProfile {
  const parsed: unknown = JSON.parse(value);
  if (
    !isRecord(parsed) ||
    typeof parsed.electricityRate !== "number" ||
    !Number.isFinite(parsed.electricityRate) ||
    parsed.electricityRate < 0 ||
    !Array.isArray(parsed.appliances)
  ) {
    throw new Error("The saved home profile has an invalid format.");
  }

  const appliances = parsed.appliances.map((item): Appliance => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.watts !== "number" ||
      !Number.isFinite(item.watts) ||
      item.watts <= 0 ||
      typeof item.hoursPerDay !== "number" ||
      !Number.isFinite(item.hoursPerDay) ||
      item.hoursPerDay <= 0 ||
      item.hoursPerDay > 24 ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      throw new Error("A saved appliance has invalid values.");
    }

    return {
      id: item.id,
      name: item.name,
      watts: item.watts,
      hoursPerDay: item.hoursPerDay,
      quantity: item.quantity,
    };
  });

  return { electricityRate: parsed.electricityRate, appliances };
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected storage error occurred.";
}

function formatNumber(value: number): string {
  return Number(value.toFixed(2)).toLocaleString("en-NG");
}

export default function Index() {
  const [period, setPeriod] = useState<Period>("Day");
  const [profile, setProfile] = useState<HomeProfile>(defaultProfile);
  const [profileReady, setProfileReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveAttempt, setSaveAttempt] = useState(0);
  const [setupOpen, setSetupOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [watts, setWatts] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [electricityRate, setElectricityRate] = useState("150");
  const [formError, setFormError] = useState<string | null>(null);
  const [rateError, setRateError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((savedProfile) => {
        if (!active) return;
        if (savedProfile) {
          const parsedProfile = parseProfile(savedProfile);
          setProfile(parsedProfile);
          setElectricityRate(String(parsedProfile.electricityRate));
        }
        setProfileReady(true);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(getErrorMessage(error));
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!profileReady) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
      .then(() => setSaveError(null))
      .catch((error: unknown) => setSaveError(getErrorMessage(error)));
  }, [profile, profileReady, saveAttempt]);

  const dailyUsageByAppliance = useMemo(
    () =>
      profile.appliances.map((appliance) => ({
        ...appliance,
        dailyKwh:
          (appliance.watts * appliance.hoursPerDay * appliance.quantity) / 1000,
      })),
    [profile.appliances],
  );
  const dailyKwh = dailyUsageByAppliance.reduce(
    (total, appliance) => total + appliance.dailyKwh,
    0,
  );
  const configuredLoadKw =
    profile.appliances.reduce(
      (total, appliance) => total + appliance.watts * appliance.quantity,
      0,
    ) / 1000;
  const periodKwh = dailyKwh * daysByPeriod[period];
  const estimatedCost = periodKwh * profile.electricityRate;
  const sortedAppliances = [...dailyUsageByAppliance].sort(
    (first, second) => second.dailyKwh - first.dailyKwh,
  );

  function resetApplianceForm() {
    setEditingId(null);
    setName("");
    setWatts("");
    setHoursPerDay("");
    setQuantity("1");
    setFormError(null);
  }

  function editAppliance(appliance: Appliance) {
    setEditingId(appliance.id);
    setName(appliance.name);
    setWatts(String(appliance.watts));
    setHoursPerDay(String(appliance.hoursPerDay));
    setQuantity(String(appliance.quantity));
    setFormError(null);
    setSetupOpen(true);
  }

  function saveAppliance() {
    const parsedWatts = Number(watts);
    const parsedHours = Number(hoursPerDay);
    const parsedQuantity = Number(quantity);

    if (!name.trim()) {
      setFormError("Enter an appliance name.");
      return;
    }
    if (!Number.isFinite(parsedWatts) || parsedWatts <= 0) {
      setFormError("Enter a wattage greater than zero.");
      return;
    }
    if (!Number.isFinite(parsedHours) || parsedHours <= 0 || parsedHours > 24) {
      setFormError("Hours used must be greater than zero and no more than 24.");
      return;
    }
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setFormError("Enter a whole number of appliances, at least 1.");
      return;
    }

    const appliance: Appliance = {
      id:
        editingId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim(),
      watts: parsedWatts,
      hoursPerDay: parsedHours,
      quantity: parsedQuantity,
    };
    setProfile((current) => ({
      ...current,
      appliances: editingId
        ? current.appliances.map((item) =>
            item.id === editingId ? appliance : item,
          )
        : [...current.appliances, appliance],
    }));
    resetApplianceForm();
  }

  function saveElectricityRate() {
    const parsedRate = Number(electricityRate);
    if (!Number.isFinite(parsedRate) || parsedRate < 0) {
      setRateError("Enter a valid rate of zero or more.");
      return;
    }

    setProfile((current) => ({ ...current, electricityRate: parsedRate }));
    setRateError(null);
  }

  function removeAppliance(id: string) {
    setProfile((current) => ({
      ...current,
      appliances: current.appliances.filter((appliance) => appliance.id !== id),
    }));
    if (editingId === id) resetApplianceForm();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
          <Text style={styles.connectionText}>Manual estimates</Text>
          <Text style={styles.connectionTime}>
            {profile.appliances.length}{" "}
            {profile.appliances.length === 1 ? "appliance" : "appliances"}
          </Text>
        </View>

        <View style={styles.powerCard}>
          <View style={styles.powerTopRow}>
            <Text style={styles.cardLabel}>CONFIGURED APPLIANCE LOAD</Text>
            <View style={styles.liveTag}>
              <Text style={styles.liveText}>ESTIMATE</Text>
            </View>
          </View>
          <View style={styles.powerValueRow}>
            <Text style={styles.powerValue}>{configuredLoadKw.toFixed(2)}</Text>
            <Text style={styles.powerUnit}>kW</Text>
          </View>
          <View style={styles.powerDivider} />
          <View style={styles.powerFooter}>
            <Text style={styles.powerFooterText}>Rated load entered</Text>
            <Text style={styles.powerFooterAccent}>
              Not a live meter reading
            </Text>
          </View>
          <View style={styles.powerGlow} />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Your usage</Text>
          <Text style={styles.demoLabel}>ESTIMATED</Text>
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
              {formatNumber(periodKwh)}
              <Text style={styles.metricUnit}> kWh</Text>
            </Text>
          </View>
          <View style={styles.metricDivider} />
          <View>
            <Text style={styles.metricLabel}>EST. COST</Text>
            <Text style={styles.costValue}>
              <Text style={styles.naira}>₦</Text>
              {Math.round(estimatedCost).toLocaleString("en-NG")}
            </Text>
          </View>
        </View>

        <View style={styles.rateSummary}>
          <Text style={styles.rateSummaryLabel}>Your electricity rate</Text>
          <Text style={styles.rateSummaryValue}>
            ₦{formatNumber(profile.electricityRate)} / kWh
          </Text>
        </View>

        <View style={styles.applianceHeading}>
          <View>
            <Text style={styles.sectionTitle}>Top appliances</Text>
            <Text style={styles.sectionHint}>Estimated daily energy use</Text>
          </View>
          <Pressable
            onPress={() => setSetupOpen((open) => !open)}
            disabled={!profileReady}
            style={styles.setupToggle}
            accessibilityRole="button"
            accessibilityState={{
              expanded: setupOpen,
              disabled: !profileReady,
            }}
          >
            <Text style={styles.setupToggleText}>
              {setupOpen ? "CLOSE" : "EDIT HOME"}
            </Text>
          </Pressable>
        </View>

        {loadError ? (
          <View style={styles.storageErrorCard}>
            <Text style={styles.storageErrorText}>
              Could not load your saved home details: {loadError}
            </Text>
            <Pressable
              onPress={() => {
                setProfileReady(false);
                setLoadError(null);
                setLoadAttempt((attempt) => attempt + 1);
              }}
              style={styles.retryButton}
              accessibilityRole="button"
            >
              <Text style={styles.retryButtonText}>Try again</Text>
            </Pressable>
          </View>
        ) : null}

        {saveError ? (
          <View style={styles.saveErrorRow}>
            <Text style={styles.saveErrorText}>
              Your changes could not be saved: {saveError}
            </Text>
            <Pressable
              onPress={() => setSaveAttempt((attempt) => attempt + 1)}
              accessibilityRole="button"
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {setupOpen && profileReady ? (
          <View style={styles.setupCard}>
            <Text style={styles.formTitle}>Home setup</Text>
            <Text style={styles.formHint}>
              Add your appliances to estimate daily energy use and cost.
            </Text>

            <Text style={styles.inputLabel}>Electricity rate (₦ per kWh)</Text>
            <View style={styles.rateInputRow}>
              <TextInput
                value={electricityRate}
                onChangeText={setElectricityRate}
                keyboardType="decimal-pad"
                style={[styles.textInput, styles.rateInput]}
                accessibilityLabel="Electricity rate in naira per kilowatt-hour"
                placeholder="150"
                placeholderTextColor="#a0aaa3"
              />
              <Pressable
                onPress={saveElectricityRate}
                style={styles.secondaryButton}
                accessibilityRole="button"
              >
                <Text style={styles.secondaryButtonText}>Save rate</Text>
              </Pressable>
            </View>
            {rateError ? (
              <Text style={styles.formError}>{rateError}</Text>
            ) : null}

            <View style={styles.formDivider} />
            <Text style={styles.formTitle}>
              {editingId ? "Edit appliance" : "Add an appliance"}
            </Text>
            <Text style={styles.inputLabel}>Appliance name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.textInput}
              placeholder="e.g. Standing fan"
              placeholderTextColor="#a0aaa3"
              returnKeyType="next"
              accessibilityLabel="Appliance name"
            />
            <View style={styles.inputColumns}>
              <View style={styles.inputColumn}>
                <Text style={styles.inputLabel}>Power (watts)</Text>
                <TextInput
                  value={watts}
                  onChangeText={setWatts}
                  keyboardType="decimal-pad"
                  style={styles.textInput}
                  placeholder="75"
                  placeholderTextColor="#a0aaa3"
                  accessibilityLabel="Appliance power in watts"
                />
              </View>
              <View style={styles.inputColumn}>
                <Text style={styles.inputLabel}>Hours used per day</Text>
                <TextInput
                  value={hoursPerDay}
                  onChangeText={setHoursPerDay}
                  keyboardType="decimal-pad"
                  style={styles.textInput}
                  placeholder="8"
                  placeholderTextColor="#a0aaa3"
                  accessibilityLabel="Hours used per day"
                />
              </View>
            </View>
            <Text style={styles.inputLabel}>How many do you have?</Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              style={styles.textInput}
              placeholder="1"
              placeholderTextColor="#a0aaa3"
              accessibilityLabel="Number of appliances"
            />
            {formError ? (
              <Text style={styles.formError}>{formError}</Text>
            ) : null}
            <View style={styles.formActions}>
              {editingId ? (
                <Pressable
                  onPress={resetApplianceForm}
                  style={styles.cancelButton}
                  accessibilityRole="button"
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={saveAppliance}
                style={styles.primaryButton}
                accessibilityRole="button"
              >
                <Text style={styles.primaryButtonText}>
                  {editingId ? "Save appliance" : "Add appliance"}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={styles.applianceList}>
          {sortedAppliances.length === 0 ? (
            <Text style={styles.emptyState}>
              No appliances added yet. Choose “Edit home” to enter your home’s
              appliances and usage.
            </Text>
          ) : null}
          {sortedAppliances.map((appliance, index) => (
            <View
              key={appliance.id}
              style={[styles.applianceRow, index > 0 && styles.applianceBorder]}
            >
              <View
                style={[
                  styles.applianceMark,
                  {
                    backgroundColor:
                      applianceColors[index % applianceColors.length],
                  },
                ]}
              />
              <View style={styles.applianceInfo}>
                <Text style={styles.applianceName}>{appliance.name}</Text>
                <Text style={styles.applianceDetail}>
                  {appliance.watts} W · {appliance.hoursPerDay} h/day ·{" "}
                  {appliance.quantity}{" "}
                  {appliance.quantity === 1 ? "unit" : "units"}
                </Text>
                <View style={styles.usageTrack}>
                  <View
                    style={[
                      styles.usageFill,
                      {
                        width: `${
                          dailyKwh > 0
                            ? (appliance.dailyKwh / dailyKwh) * 100
                            : 0
                        }%`,
                        backgroundColor:
                          applianceColors[index % applianceColors.length],
                      },
                    ]}
                  />
                </View>
              </View>
              <View style={styles.applianceAmount}>
                <Text style={styles.applianceValue}>
                  {formatNumber(appliance.dailyKwh)}
                </Text>
                <Text style={styles.applianceUnit}>kWh</Text>
              </View>
              <View style={styles.applianceActions}>
                <Pressable
                  onPress={() => editAppliance(appliance)}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${appliance.name}`}
                  hitSlop={6}
                >
                  <Text style={styles.applianceActionText}>Edit</Text>
                </Pressable>
                <Pressable
                  onPress={() => removeAppliance(appliance.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${appliance.name}`}
                  hitSlop={6}
                >
                  <Text style={styles.removeActionText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.footnote}>
          Estimates use appliance wattage × daily hours × quantity. Your actual
          usage may vary. Weekly estimates use 7 days; monthly estimates use 30
          days.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rateSummary: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 13,
    marginBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rateSummaryLabel: { color: "#7b8780", fontSize: 11 },
  rateSummaryValue: { color: "#30443a", fontSize: 12, fontWeight: "700" },
  setupToggle: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    backgroundColor: "#e5ede6",
    borderRadius: 9,
  },
  setupToggleText: {
    color: "#426c54",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  storageErrorCard: {
    padding: 14,
    backgroundColor: "#fff2ec",
    borderRadius: 12,
    marginBottom: 12,
  },
  storageErrorText: { color: "#8e4333", fontSize: 12, lineHeight: 18 },
  retryButton: { alignSelf: "flex-start", marginTop: 9 },
  retryButtonText: { color: "#426c54", fontSize: 12, fontWeight: "700" },
  saveErrorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 12,
    backgroundColor: "#fff2ec",
    borderRadius: 12,
    marginBottom: 12,
  },
  saveErrorText: { flex: 1, color: "#8e4333", fontSize: 11, lineHeight: 16 },
  setupCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
  },
  formTitle: { color: "#30443a", fontSize: 14, fontWeight: "700" },
  formHint: { color: "#88948d", fontSize: 11, lineHeight: 16, marginTop: 4 },
  inputLabel: {
    color: "#536158",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 13,
    marginBottom: 6,
  },
  textInput: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: "#e3e9e3",
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: "#263b33",
    backgroundColor: "#fbfcfa",
    fontSize: 13,
  },
  rateInputRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  rateInput: { flex: 1 },
  secondaryButton: {
    minHeight: 42,
    paddingHorizontal: 14,
    justifyContent: "center",
    backgroundColor: "#e7eee8",
    borderRadius: 9,
  },
  secondaryButtonText: { color: "#426c54", fontSize: 11, fontWeight: "700" },
  formDivider: { height: 1, backgroundColor: "#edf0ed", marginVertical: 16 },
  inputColumns: { flexDirection: "row", gap: 10 },
  inputColumn: { flex: 1 },
  formError: { color: "#a44332", fontSize: 11, lineHeight: 16, marginTop: 8 },
  formActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 9,
    marginTop: 15,
  },
  cancelButton: {
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: "#f0f3f0",
  },
  cancelButtonText: { color: "#536158", fontSize: 11, fontWeight: "700" },
  primaryButton: {
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 9,
    backgroundColor: "#356b58",
  },
  primaryButtonText: { color: "#fff", fontSize: 11, fontWeight: "700" },
  emptyState: {
    color: "#7b8780",
    fontSize: 12,
    lineHeight: 18,
    paddingVertical: 18,
    paddingHorizontal: 4,
  },
  applianceActions: { alignItems: "flex-end", gap: 7, marginLeft: 9 },
  applianceActionText: { color: "#548069", fontSize: 10, fontWeight: "700" },
  removeActionText: { color: "#a45b4b", fontSize: 10, fontWeight: "600" },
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
  applianceHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionHint: { color: "#88948d", fontSize: 11, marginTop: 4 },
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
