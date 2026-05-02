const colors = {
  light: {
    text: "#2C2C2C",
    tint: "#5B8A6B",
    background: "#F7F4EF",
    foreground: "#2C2C2C",
    card: "#FFFFFF",
    cardForeground: "#2C2C2C",
    primary: "#5B8A6B",
    primaryForeground: "#FFFFFF",
    secondary: "#EEF5F0",
    secondaryForeground: "#2C2C2C",
    muted: "#F0EDE8",
    mutedForeground: "#8A8580",
    accent: "#C4A882",
    accentForeground: "#2C2C2C",
    destructive: "#E05C5C",
    destructiveForeground: "#FFFFFF",
    border: "#E5DDD5",
    input: "#E5DDD5",
  },
  radius: 14,
};

export const MOOD_COLORS: Record<number, string> = {
  1: "#E05C5C",
  2: "#E8924B",
  3: "#D4B44A",
  4: "#7DBF7A",
  5: "#4A9B6F",
};

export const MOOD_LABELS: Record<number, string> = {
  1: "Tough",
  2: "Low",
  3: "Okay",
  4: "Good",
  5: "Great",
};

export const PROMPTS = [
  "What are three things you're grateful for today?",
  "Describe a moment that made you smile recently.",
  "What emotion are you sitting with right now?",
  "What is one thing you'd like to let go of today?",
  "Describe your ideal day from morning to night.",
  "What boundaries do you need to set to protect your peace?",
  "Write about someone who has positively impacted your life.",
  "What does self-care look like for you right now?",
  "What are you most proud of this week?",
  "What is something you've been avoiding, and why?",
  "If you could give your past self one piece of advice, what would it be?",
  "What small joy did you experience today?",
  "Describe a challenge you're facing and one possible step forward.",
  "What do you need more of in your life right now?",
  "Write about a place where you feel completely at peace.",
  "What does happiness mean to you at this point in your life?",
  "What are three things you love about yourself?",
  "How have you grown or changed in the past year?",
  "What would make tomorrow even better?",
  "Write a letter to your future self, one year from now.",
  "What is your body trying to tell you today?",
  "What relationships in your life are nourishing you?",
  "What fear has been holding you back lately?",
  "How can you show yourself more compassion today?",
  "What values matter most to you, and are you living by them?",
  "Describe something beautiful you noticed recently.",
  "What is one habit you want to cultivate for your wellbeing?",
  "What does your inner critic say, and how can you respond with kindness?",
  "What are you looking forward to?",
  "If your feelings today had a color, what would they be?",
];

export default colors;
