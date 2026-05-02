import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { MOOD_COLORS, MOOD_LABELS } from "@/constants/colors";
import { useColors } from "@/hooks/useColors";

interface MoodPickerProps {
  selected: number | null;
  onSelect: (mood: number) => void;
}

const MOODS = [1, 2, 3, 4, 5];

export function MoodPicker({ selected, onSelect }: MoodPickerProps) {
  const colors = useColors();

  const handleSelect = (mood: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect(mood);
  };

  return (
    <View style={styles.container}>
      {MOODS.map((mood) => {
        const isSelected = selected === mood;
        const moodColor = MOOD_COLORS[mood];
        return (
          <TouchableOpacity
            key={mood}
            onPress={() => handleSelect(mood)}
            style={styles.moodItem}
            activeOpacity={0.75}
          >
            <View
              style={[
                styles.circle,
                { backgroundColor: isSelected ? moodColor : colors.muted },
                isSelected && styles.selectedCircle,
                isSelected && { shadowColor: moodColor },
              ]}
            >
              <Text
                style={[
                  styles.moodNumber,
                  { color: isSelected ? "#FFFFFF" : colors.mutedForeground },
                ]}
              >
                {mood}
              </Text>
            </View>
            <Text
              style={[
                styles.moodLabel,
                {
                  color: isSelected ? moodColor : colors.mutedForeground,
                  fontWeight: isSelected ? "600" : "400",
                },
              ]}
            >
              {MOOD_LABELS[mood]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  moodItem: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedCircle: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
    transform: [{ scale: 1.1 }],
  },
  moodNumber: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  moodLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
  },
});
