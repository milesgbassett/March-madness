import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { UserBracket, ActualResults } from '../types';
import { loadBrackets, saveBrackets, loadResults, saveResults } from '../utils/storage';
import { getBracketStructure, clearInvalidatedPicks } from '../utils/bracket';

interface AppContextType {
  brackets: UserBracket[];
  results: ActualResults;
  createBracket: (name: string) => UserBracket;
  deleteBracket: (id: string) => void;
  renameBracket: (id: string, name: string) => void;
  duplicateBracket: (id: string) => UserBracket | null;
  makePick: (bracketId: string, gameId: number, teamId: number) => void;
  setResult: (gameId: number, teamId: number) => void;
  clearResult: (gameId: number) => void;
  getBracket: (id: string) => UserBracket | undefined;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [brackets, setBrackets] = useState<UserBracket[]>(() => loadBrackets());
  const [results, setResults] = useState<ActualResults>(() => loadResults());

  useEffect(() => { saveBrackets(brackets); }, [brackets]);
  useEffect(() => { saveResults(results); }, [results]);

  const createBracket = useCallback((name: string): UserBracket => {
    const newBracket: UserBracket = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date().toISOString(),
      picks: {},
    };
    setBrackets(prev => [...prev, newBracket]);
    return newBracket;
  }, []);

  const deleteBracket = useCallback((id: string) => {
    setBrackets(prev => prev.filter(b => b.id !== id));
  }, []);

  const renameBracket = useCallback((id: string, name: string) => {
    setBrackets(prev => prev.map(b => b.id === id ? { ...b, name } : b));
  }, []);

  const duplicateBracket = useCallback((id: string): UserBracket | null => {
    const source = brackets.find(b => b.id === id);
    if (!source) return null;
    const newBracket: UserBracket = {
      id: crypto.randomUUID(),
      name: `${source.name} (copy)`,
      createdAt: new Date().toISOString(),
      picks: { ...source.picks },
    };
    setBrackets(prev => [...prev, newBracket]);
    return newBracket;
  }, [brackets]);

  const makePick = useCallback((bracketId: string, gameId: number, teamId: number) => {
    const games = getBracketStructure();
    setBrackets(prev => prev.map(b => {
      if (b.id !== bracketId) return b;
      let newPicks = { ...b.picks, [gameId]: teamId };
      newPicks = clearInvalidatedPicks(newPicks, gameId, games);
      return { ...b, picks: newPicks };
    }));
  }, []);

  const setResult = useCallback((gameId: number, teamId: number) => {
    const games = getBracketStructure();
    setResults(prev => {
      let newPicks = { ...prev.picks, [gameId]: teamId };
      newPicks = clearInvalidatedPicks(newPicks, gameId, games);
      return { picks: newPicks };
    });
  }, []);

  const clearResult = useCallback((gameId: number) => {
    const games = getBracketStructure();
    setResults(prev => {
      const newPicks = { ...prev.picks };
      delete newPicks[gameId];
      // Clear downstream results
      const cleared = clearInvalidatedPicks(newPicks, gameId, games);
      return { picks: cleared };
    });
  }, []);

  const getBracket = useCallback((id: string) => {
    return brackets.find(b => b.id === id);
  }, [brackets]);

  return (
    <AppContext.Provider value={{
      brackets, results,
      createBracket, deleteBracket, renameBracket, duplicateBracket,
      makePick, setResult, clearResult, getBracket,
    }}>
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
