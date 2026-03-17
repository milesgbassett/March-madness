import type { Game, Region } from '../types';

const REGIONS: Region[] = ['East', 'West', 'South', 'Midwest'];

// Seed matchup order for round 1 (pairs): 1v16, 8v9, 5v12, 4v13, 6v11, 3v14, 7v10, 2v15
// Each pair is [topSeedIndex, bottomSeedIndex] into the team array for that region
// Team array order per region: seed1, seed16, seed8, seed9, seed5, seed12, seed4, seed13, seed6, seed11, seed3, seed14, seed7, seed10, seed2, seed15
const R1_MATCHUPS: [number, number][] = [
  [0, 1],   // 1 vs 16
  [2, 3],   // 8 vs 9
  [4, 5],   // 5 vs 12
  [6, 7],   // 4 vs 13
  [8, 9],   // 6 vs 11
  [10, 11], // 3 vs 14
  [12, 13], // 7 vs 10
  [14, 15], // 2 vs 15
];

export function generateBracketStructure(): Game[] {
  const games: Game[] = [];
  let gameId = 0;

  // Round 1: 8 games per region = 32 games (ids 0-31)
  for (let r = 0; r < 4; r++) {
    const region = REGIONS[r];
    for (let m = 0; m < 8; m++) {
      games.push({
        id: gameId,
        round: 1,
        region,
        topSourceGameId: null,
        bottomSourceGameId: null,
        topSeedSlot: R1_MATCHUPS[m][0] + r * 16,
        bottomSeedSlot: R1_MATCHUPS[m][1] + r * 16,
      });
      gameId++;
    }
  }

  // Round 2: 4 games per region = 16 games (ids 32-47)
  for (let r = 0; r < 4; r++) {
    const region = REGIONS[r];
    const regionStart = r * 8; // first game id for this region in round 1
    for (let m = 0; m < 4; m++) {
      games.push({
        id: gameId,
        round: 2,
        region,
        topSourceGameId: regionStart + m * 2,
        bottomSourceGameId: regionStart + m * 2 + 1,
      });
      gameId++;
    }
  }

  // Round 3 (Sweet 16): 2 games per region = 8 games (ids 48-55)
  for (let r = 0; r < 4; r++) {
    const region = REGIONS[r];
    const roundStart = 32 + r * 4;
    for (let m = 0; m < 2; m++) {
      games.push({
        id: gameId,
        round: 3,
        region,
        topSourceGameId: roundStart + m * 2,
        bottomSourceGameId: roundStart + m * 2 + 1,
      });
      gameId++;
    }
  }

  // Round 4 (Elite 8): 1 game per region = 4 games (ids 56-59)
  for (let r = 0; r < 4; r++) {
    const region = REGIONS[r];
    const roundStart = 48 + r * 2;
    games.push({
      id: gameId,
      round: 4,
      region,
      topSourceGameId: roundStart,
      bottomSourceGameId: roundStart + 1,
    });
    gameId++;
  }

  // Round 5 (Final Four): 2 games (ids 60-61)
  // East vs West, South vs Midwest
  games.push({
    id: 60,
    round: 5,
    region: 'Final Four',
    topSourceGameId: 56,    // East champion
    bottomSourceGameId: 57, // West champion
  });
  games.push({
    id: 61,
    round: 5,
    region: 'Final Four',
    topSourceGameId: 58,    // South champion
    bottomSourceGameId: 59, // Midwest champion
  });

  // Round 6 (Championship): 1 game (id 62)
  games.push({
    id: 62,
    round: 6,
    region: 'Final Four',
    topSourceGameId: 60,
    bottomSourceGameId: 61,
  });

  return games;
}

// Get the team ID that occupies a slot in a game, given picks
export function getTeamForSlot(
  game: Game,
  slot: 'top' | 'bottom',
  picks: Record<number, number | null>,
  allTeams: { id: number }[]
): number | null {
  if (game.round === 1) {
    const seedSlot = slot === 'top' ? game.topSeedSlot : game.bottomSeedSlot;
    if (seedSlot == null) return null;
    return allTeams[seedSlot]?.id ?? null;
  }
  const sourceGameId = slot === 'top' ? game.topSourceGameId : game.bottomSourceGameId;
  if (sourceGameId == null) return null;
  return picks[sourceGameId] ?? null;
}

// Clear picks that become invalid when a pick changes
export function clearInvalidatedPicks(
  picks: Record<number, number | null>,
  changedGameId: number,
  games: Game[]
): Record<number, number | null> {
  const newPicks = { ...picks };

  // Find all games that depend on this game (directly or transitively)
  const queue = [changedGameId];
  while (queue.length > 0) {
    const gid = queue.shift()!;
    // Find games fed by this game
    for (const game of games) {
      if (game.topSourceGameId === gid || game.bottomSourceGameId === gid) {
        // If the pick for this downstream game was a team that is no longer
        // the winner of the source game, clear it
        const currentPick = newPicks[game.id];
        if (currentPick != null) {
          // Check if the picked team can still reach this game
          const topTeam = getTeamForSlot(game, 'top', newPicks, Array.from({ length: 64 }, (_, i) => ({ id: i })));
          const bottomTeam = getTeamForSlot(game, 'bottom', newPicks, Array.from({ length: 64 }, (_, i) => ({ id: i })));
          if (currentPick !== topTeam && currentPick !== bottomTeam) {
            newPicks[game.id] = null;
            queue.push(game.id);
          }
        }
      }
    }
  }

  return newPicks;
}

export function getGamesForRegion(games: Game[], region: Region): Game[] {
  return games.filter(g => g.region === region);
}

export function getGamesForRound(games: Game[], round: number): Game[] {
  return games.filter(g => g.round === round);
}

export function getRegionGamesForRound(games: Game[], region: Region, round: number): Game[] {
  return games.filter(g => g.region === region && g.round === round);
}

// Cached bracket structure
let _bracketStructure: Game[] | null = null;
export function getBracketStructure(): Game[] {
  if (!_bracketStructure) {
    _bracketStructure = generateBracketStructure();
  }
  return _bracketStructure;
}
