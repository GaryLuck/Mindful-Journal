import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PROMPTS } from "@/constants/colors";
import { formatDate, useJournal } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";

function getDailyPromptIndex(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return dayOfYear % PROMPTS.length;
}

export default function PromptsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { entries, setPendingPrompt } = useJournal();
  const [search, setSearch] = useState("");

  const todayStr = formatDate(new Date());
  const todayEntry = entries[todayStr];
  const usedPrompts = new Set(Object.values(entries).map(e => e.prompt));
  const dailyIndex = getDailyPromptIndex(new Date());

  const filtered = PROMPTS.filter(p =>
    p.toLowerCase().includes(search.toLowerCase())
  );

  const handleUsePrompt = (prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPendingPrompt(prompt);
    router.navigate("/(tabs)/");
  };

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <View style={[styles.headerArea, { paddingTop: topPad + 16, paddingHorizontal: 20 }]}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Writing Prompts
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {PROMPTS.length} prompts to guide your reflection
        </Text>

        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            placeholder="Search prompts..."
            placeholderTextColor={colors.mutedForeground}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: bottomPad + 100 },
        ]}
        scrollEnabled={!!filtered.length}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="search" size={36} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No prompts match your search
            </Text>
          </View>
        }
        renderItem={({ item: prompt, index }) => {
          const isDaily = PROMPTS.indexOf(prompt) === dailyIndex;
          const isUsed = usedPrompts.has(prompt);
          const isTodayPrompt = todayEntry?.prompt === prompt;

          return (
            <View
              style={[
                styles.promptCard,
                {
                  backgroundColor: colors.card,
                  borderColor: isDaily ? colors.primary : colors.border,
                  borderWidth: isDaily ? 1.5 : 1,
                },
              ]}
            >
              {isDaily && (
                <View style={[styles.dailyBadge, { backgroundColor: colors.secondary }]}>
                  <Feather name="sun" size={11} color={colors.primary} />
                  <Text style={[styles.dailyBadgeText, { color: colors.primary }]}>
                    Today's prompt
                  </Text>
                </View>
              )}
              <Text style={[styles.promptText, { color: colors.foreground }]}>
                {prompt}
              </Text>
              <View style={styles.promptFooter}>
                {isTodayPrompt ? (
                  <View style={[styles.writtenBadge, { backgroundColor: `${colors.primary}15` }]}>
                    <Feather name="check" size={12} color={colors.primary} />
                    <Text style={[styles.writtenText, { color: colors.primary }]}>Written today</Text>
                  </View>
                ) : isUsed ? (
                  <View style={[styles.writtenBadge, { backgroundColor: colors.muted }]}>
                    <Feather name="clock" size={12} color={colors.mutedForeground} />
                    <Text style={[styles.writtenText, { color: colors.mutedForeground }]}>Used before</Text>
                  </View>
                ) : (
                  <View style={styles.spacer} />
                )}

                <TouchableOpacity
                  style={[
                    styles.useButton,
                    { backgroundColor: isTodayPrompt ? colors.secondary : colors.primary },
                  ]}
                  onPress={() => handleUsePrompt(prompt)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.useButtonText,
                      { color: isTodayPrompt ? colors.primary : "#FFFFFF" },
                    ]}
                  >
                    {isTodayPrompt ? "Edit" : "Write"}
                  </Text>
                  <Feather
                    name="edit-2"
                    size={12}
                    color={isTodayPrompt ? colors.primary : "#FFFFFF"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerArea: {
    paddingBottom: 12,
  },
  screenTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 14,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 10,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  promptCard: {
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  dailyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  dailyBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  promptText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 22,
  },
  promptFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  writtenBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  writtenText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  spacer: { flex: 1 },
  useButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  useButtonText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
});
