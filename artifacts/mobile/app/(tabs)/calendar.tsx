import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOOD_COLORS, MOOD_LABELS } from "@/constants/colors";
import { formatDate, useJournal } from "@/context/JournalContext";
import { useColors } from "@/hooks/useColors";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getCalendarDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  while (days.length % 7 !== 0) days.push(null);
  return days;
}

function formatCalDate(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function CalendarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { entries, getEntry } = useJournal();

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const todayStr = formatDate(now);
  const calDays = getCalendarDays(viewYear, viewMonth);
  const rows: (number | null)[][] = [];
  for (let i = 0; i < calDays.length; i += 7) {
    rows.push(calDays.slice(i, i + 7));
  }

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    const nextDate = new Date(viewYear, viewMonth + 1, 1);
    if (nextDate > now) return;
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const isNextDisabled =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const totalEntries = Object.keys(entries).length;
  const moodCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  Object.values(entries).forEach(e => {
    if (e.mood >= 1 && e.mood <= 5) moodCounts[e.mood]++;
  });
  const avgMood =
    totalEntries > 0
      ? Object.values(entries).reduce((sum, e) => sum + (e.mood || 0), 0) / totalEntries
      : 0;

  const selectedEntry = selectedDate ? getEntry(selectedDate) : null;

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const DAY_SIZE = 42;

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: topPad + 16, paddingBottom: bottomPad + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>
        Mood History
      </Text>

      {totalEntries > 0 && (
        <View style={[styles.statsRow, { marginBottom: 16 }]}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{totalEntries}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Entries</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNum, { color: avgMood >= 1 ? MOOD_COLORS[Math.round(avgMood)] : colors.primary }]}>
              {avgMood > 0 ? avgMood.toFixed(1) : "—"}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Avg mood</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>
              {Object.keys(entries).filter(d => d.startsWith(`${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`)).length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>This month</Text>
          </View>
        </View>
      )}

      <View style={[styles.calCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={prevMonth} style={styles.navBtn} activeOpacity={0.7}>
            <Feather name="chevron-left" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.monthTitle, { color: colors.foreground }]}>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
          <TouchableOpacity
            onPress={nextMonth}
            style={[styles.navBtn, { opacity: isNextDisabled ? 0.3 : 1 }]}
            activeOpacity={0.7}
            disabled={isNextDisabled}
          >
            <Feather name="chevron-right" size={22} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <View style={styles.dayHeaders}>
          {DAY_NAMES.map(d => (
            <View key={d} style={[styles.dayCell, { width: DAY_SIZE }]}>
              <Text style={[styles.dayHeaderText, { color: colors.mutedForeground }]}>{d}</Text>
            </View>
          ))}
        </View>

        {rows.map((row, ri) => (
          <View key={ri} style={styles.weekRow}>
            {row.map((day, di) => {
              if (!day) return <View key={di} style={[styles.dayCell, { width: DAY_SIZE, height: DAY_SIZE }]} />;
              const dateStr = formatCalDate(viewYear, viewMonth, day);
              const entry = getEntry(dateStr);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              const isFuture = dateStr > todayStr;
              const moodColor = entry ? MOOD_COLORS[entry.mood] : null;

              return (
                <TouchableOpacity
                  key={di}
                  style={[
                    styles.dayCell,
                    {
                      width: DAY_SIZE,
                      height: DAY_SIZE,
                      backgroundColor: moodColor
                        ? `${moodColor}25`
                        : "transparent",
                      borderRadius: 10,
                      borderWidth: isSelected ? 2 : isToday && !entry ? 1.5 : 0,
                      borderColor: isSelected
                        ? colors.primary
                        : isToday
                        ? colors.primary
                        : "transparent",
                    },
                  ]}
                  onPress={() => {
                    if (!isFuture) setSelectedDate(isSelected ? null : dateStr);
                  }}
                  activeOpacity={0.7}
                  disabled={isFuture}
                >
                  {moodColor && (
                    <View
                      style={[
                        styles.moodDot,
                        { backgroundColor: moodColor },
                      ]}
                    />
                  )}
                  <Text
                    style={[
                      styles.dayText,
                      {
                        color: isFuture
                          ? colors.border
                          : isToday
                          ? colors.primary
                          : colors.foreground,
                        fontFamily: isToday ? "Inter_700Bold" : "Inter_400Regular",
                      },
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}

        <View style={[styles.legend, { borderTopColor: colors.border }]}>
          {[1, 2, 3, 4, 5].map(m => (
            <View key={m} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: MOOD_COLORS[m] }]} />
              <Text style={[styles.legendText, { color: colors.mutedForeground }]}>
                {MOOD_LABELS[m]}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {selectedEntry && (
        <View style={[styles.entryPreview, { backgroundColor: colors.card, borderColor: MOOD_COLORS[selectedEntry.mood] }]}>
          <View style={styles.entryPreviewHeader}>
            <View style={[styles.moodTag, { backgroundColor: `${MOOD_COLORS[selectedEntry.mood]}20` }]}>
              <View style={[styles.moodTagDot, { backgroundColor: MOOD_COLORS[selectedEntry.mood] }]} />
              <Text style={[styles.moodTagText, { color: MOOD_COLORS[selectedEntry.mood] }]}>
                {MOOD_LABELS[selectedEntry.mood]}
              </Text>
            </View>
            <Text style={[styles.entryDate, { color: colors.mutedForeground }]}>
              {new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </Text>
          </View>
          {selectedEntry.prompt ? (
            <Text style={[styles.entryPromptPreview, { color: colors.mutedForeground }]} numberOfLines={1}>
              {selectedEntry.prompt}
            </Text>
          ) : null}
          {selectedEntry.content ? (
            <Text style={[styles.entryContent, { color: colors.foreground }]} numberOfLines={4}>
              {selectedEntry.content}
            </Text>
          ) : (
            <Text style={[styles.noContent, { color: colors.mutedForeground }]}>
              Mood only — no written entry
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  screenTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  statNum: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  calCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  navBtn: {
    padding: 6,
  },
  monthTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  dayHeaders: {
    flexDirection: "row",
    marginBottom: 4,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: 4,
  },
  dayCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  dayHeaderText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  moodDot: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dayText: {
    fontSize: 13,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 8,
  },
  legendItem: {
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
  },
  entryPreview: {
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  entryPreviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  moodTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  moodTagDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  moodTagText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  entryDate: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  entryPromptPreview: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
  },
  entryContent: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  noContent: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
  },
});
