import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  mood: number;
  prompt: string;
  createdAt: number;
  updatedAt: number;
}

interface JournalContextType {
  entries: Record<string, JournalEntry>;
  saveEntry: (entry: JournalEntry) => Promise<void>;
  deleteEntry: (date: string) => Promise<void>;
  getEntry: (date: string) => JournalEntry | undefined;
  pendingPrompt: string | null;
  setPendingPrompt: (prompt: string | null) => void;
  isLoading: boolean;
}

const JournalContext = createContext<JournalContextType | null>(null);

const STORAGE_KEY = "@mindfulme_journal_entries";

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function computeStreak(entries: Record<string, JournalEntry>): number {
  const today = formatDate(new Date());
  const hasToday = !!entries[today];
  let streak = 0;
  const checkFrom = new Date();
  if (!hasToday) checkFrom.setDate(checkFrom.getDate() - 1);

  for (let i = 0; i < 365; i++) {
    const d = new Date(checkFrom);
    d.setDate(checkFrom.getDate() - i);
    const dateStr = formatDate(d);
    if (entries[dateStr]) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<Record<string, JournalEntry>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setEntries(JSON.parse(stored));
      } catch {
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const saveEntry = useCallback(
    async (entry: JournalEntry) => {
      const updated = { ...entries, [entry.date]: entry };
      setEntries(updated);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
    },
    [entries]
  );

  const deleteEntry = useCallback(
    async (date: string) => {
      const updated = { ...entries };
      delete updated[date];
      setEntries(updated);
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
    },
    [entries]
  );

  const getEntry = useCallback(
    (date: string) => entries[date],
    [entries]
  );

  return (
    <JournalContext.Provider
      value={{
        entries,
        saveEntry,
        deleteEntry,
        getEntry,
        pendingPrompt,
        setPendingPrompt,
        isLoading,
      }}
    >
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const ctx = useContext(JournalContext);
  if (!ctx) throw new Error("useJournal must be used within JournalProvider");
  return ctx;
}
