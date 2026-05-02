import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MoodPicker } from "@/components/MoodPicker";
import { PROMPTS } from "@/constants/colors";
import { useColors } from "@/hooks/useColors";
import {
  JournalEntry,
  computeStreak,
  formatDate,
  useJournal,
} from "@/context/JournalContext";

function getDailyPrompt(date: Date): string {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return PROMPTS[dayOfYear % PROMPTS.length];
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function TodayScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getEntry, saveEntry, entries, pendingPrompt, setPendingPrompt } =
    useJournal();
  const router = useRouter();

  const today = new Date();
  const todayStr = formatDate(today);
  const existingEntry = getEntry(todayStr);
  const dailyPrompt = getDailyPrompt(today);

  const [mood, setMood] = useState<number | null>(existingEntry?.mood ?? null);
  const [content, setContent] = useState(existingEntry?.content ?? "");
  const [activePrompt, setActivePrompt] = useState(
    existingEntry?.prompt ?? dailyPrompt
  );
  const [saved, setSaved] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const streak = computeStreak(entries);

  useEffect(() => {
    if (pendingPrompt) {
      setActivePrompt(pendingPrompt);
      setPendingPrompt(null);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [pendingPrompt]);

  useEffect(() => {
    const existing = getEntry(todayStr);
    if (existing) {
      setMood(existing.mood);
      setContent(existing.content);
      setActivePrompt(existing.prompt);
    }
  }, [todayStr]);

  const handleSave = async () => {
    if (!mood && !content.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const id = todayStr;
    const entry: JournalEntry = {
      id,
      date: todayStr,
      content: content.trim(),
      mood: mood ?? 3,
      prompt: activePrompt,
      createdAt: existingEntry?.createdAt ?? Date.now(),
      updatedAt: Date.now(),
    };
    await saveEntry(entry);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 120 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.date, { color: colors.foreground }]}>
              {formatDisplayDate(today)}
            </Text>
          </View>
          {streak > 0 && (
            <View
              style={[styles.streakBadge, { backgroundColor: colors.secondary }]}
            >
              <Feather name="zap" size={14} color={colors.primary} />
              <Text style={[styles.streakText, { color: colors.primary }]}>
                {streak} {streak === 1 ? "day" : "days"}
              </Text>
            </View>
          )}
        </View>

        <View
          style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            How are you feeling?
          </Text>
          <MoodPicker selected={mood} onSelect={setMood} />
        </View>

        <View
          style={[styles.promptSection, { backgroundColor: colors.secondary, borderColor: colors.border }]}
        >
          <View style={styles.promptHeader}>
            <Feather name="feather" size={14} color={colors.primary} />
            <Text style={[styles.promptLabel, { color: colors.primary }]}>
              Today's prompt
            </Text>
          </View>
          <Text style={[styles.promptText, { color: colors.foreground }]}>
            {activePrompt}
          </Text>
        </View>

        <View
          style={[styles.editorSection, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <TextInput
            ref={inputRef}
            style={[styles.textInput, { color: colors.foreground }]}
            placeholder="Start writing here... there are no rules."
            placeholderTextColor={colors.mutedForeground}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            scrollEnabled={false}
          />
          {content.length > 0 && (
            <Text style={[styles.wordCount, { color: colors.mutedForeground }]}>
              {wordCount} {wordCount === 1 ? "word" : "words"}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.saveButton,
            {
              backgroundColor: saved ? colors.primary : colors.primary,
              opacity: !mood && !content.trim() ? 0.5 : 1,
            },
          ]}
          onPress={handleSave}
          activeOpacity={0.8}
          disabled={!mood && !content.trim()}
        >
          {saved ? (
            <Feather name="check" size={18} color="#fff" />
          ) : (
            <Feather name="save" size={18} color="#fff" />
          )}
          <Text style={styles.saveButtonText}>
            {saved ? "Saved" : existingEntry ? "Update Entry" : "Save Entry"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  date: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 4,
  },
  streakText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  promptSection: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    gap: 8,
  },
  promptHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  promptLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  promptText: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    lineHeight: 22,
  },
  editorSection: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    minHeight: 180,
  },
  textInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    lineHeight: 26,
    minHeight: 140,
  },
  wordCount: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
    marginTop: 8,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 8,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
