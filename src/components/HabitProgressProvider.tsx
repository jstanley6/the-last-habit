import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { checkedToday, localDay, setHabit, summarize } from '../domain/habitEngine';
import type { HabitID, Progress } from '../domain/habitEngine';
import { readProgress, saveProgress } from '../domain/progressJournal';
import { habitStorage } from '../services/habitStorage';

type Model = {
  progress: Progress | null;
  day: string;
  busy: boolean;
  message: string | null;
  retry: () => Promise<void>;
  toggle: (habit: HabitID) => Promise<void>;
};
const Context = createContext<Model | null>(null);

export function HabitProgressProvider({ children }: React.PropsWithChildren) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [day, setDay] = useState(localDay);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const current = useRef<Progress | null>(null);
  const pending = useRef(false);
  const apply = useCallback((value: Progress | null) => {
    current.current = value;
    setProgress(value);
  }, []);

  const retry = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const snapshot = await readProgress(habitStorage);
      apply(snapshot.state);
      if (snapshot.recovered) setMessage('Recovered the last valid save. Review your check-ins.');
    } catch {
      apply(null);
      setMessage('Cannot read progress right now. Your saved data has not been replaced.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, [apply]);

  useEffect(() => {
    void retry();
    const updateDay = () => setDay(localDay());
    const clock = setInterval(updateDay, 30000);
    const listener = AppState.addEventListener('change', status => {
      if (status === 'active') updateDay();
    });
    return () => { clearInterval(clock); listener.remove(); };
  }, [retry]);

  const toggle = useCallback(async (habit: HabitID) => {
    if (!current.current || pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage(null);
    const before = current.current;
    try {
      const today = localDay();
      setDay(today);
      if (today !== day) {
        setMessage('A new day has started. Make your check-in for today.');
        return;
      }
      const after = setHabit(before, today, habit, !checkedToday(before, today).includes(habit));
      await saveProgress(habitStorage, before, after);
      apply(after);
    } catch {
      try {
        const snapshot = await readProgress(habitStorage);
        apply(snapshot.state);
        setMessage('The save could not be confirmed. Check the restored status before trying again.');
      } catch {
        apply(null);
        setMessage('Storage is unavailable. Retry loading when it is available; do not clear app data.');
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }, [apply, day]);

  return <Context.Provider value={{ progress, day, busy, message, retry, toggle }}>{children}</Context.Provider>;
}

export function useHabitProgress() {
  const model = useContext(Context);
  if (!model) throw new Error('Habit progress provider is missing');
  const { progress, day } = model;
  return { ...model, summary: progress ? summarize(progress, day) : null, checked: progress ? checkedToday(progress, day) : [] };
}
