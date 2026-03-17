export type Region = 'East' | 'West' | 'South' | 'Midwest';

export interface Team {
  id: number;
  name: string;
  seed: number;
  region: Region;
}

export interface Game {
  id: number;
  round: number; // 1-6
  region: Region | 'Final Four';
  topSourceGameId: number | null;
  bottomSourceGameId: number | null;
  topSeedSlot?: number;
  bottomSeedSlot?: number;
}

export interface UserBracket {
  id: string;
  name: string;
  createdAt: string;
  picks: Record<number, number | null>; // gameId -> winning team id
}

export interface ActualResults {
  picks: Record<number, number | null>; // gameId -> winning team id
}

export interface BracketScore {
  bracketId: string;
  bracketName: string;
  totalScore: number;
  roundScores: number[];
  correctPicks: number;
  totalDecided: number;
  possibleRemaining: number;
  maxPossible: number;
}
