import type { Game, BracketScore, UserBracket, ActualResults } from '../types';

export const POINTS_PER_ROUND = [10, 20, 40, 80, 160, 320];
export const ROUND_NAMES = ['Round of 64', 'Round of 32', 'Sweet 16', 'Elite 8', 'Final Four', 'Championship'];

export function scoreBracket(
  bracket: UserBracket,
  results: ActualResults,
  games: Game[]
): BracketScore {
  let totalScore = 0;
  const roundScores = [0, 0, 0, 0, 0, 0];
  let correctPicks = 0;
  let totalDecided = 0;
  let possibleRemaining = 0;

  for (const game of games) {
    const actual = results.picks[game.id];
    const userPick = bracket.picks[game.id];
    const roundIdx = game.round - 1;
    const pts = POINTS_PER_ROUND[roundIdx];

    if (actual != null) {
      totalDecided++;
      if (userPick === actual) {
        roundScores[roundIdx] += pts;
        totalScore += pts;
        correctPicks++;
      }
    } else {
      possibleRemaining += pts;
    }
  }

  return {
    bracketId: bracket.id,
    bracketName: bracket.name,
    totalScore,
    roundScores,
    correctPicks,
    totalDecided,
    possibleRemaining,
    maxPossible: totalScore + possibleRemaining,
  };
}

export function scoreAllBrackets(
  brackets: UserBracket[],
  results: ActualResults,
  games: Game[]
): BracketScore[] {
  return brackets
    .map(b => scoreBracket(b, results, games))
    .sort((a, b) => b.totalScore - a.totalScore || b.maxPossible - a.maxPossible);
}

export function getTotalPossiblePoints(): number {
  // 32 * 10 + 16 * 20 + 8 * 40 + 4 * 80 + 2 * 160 + 1 * 320 = 1920
  return 32 * 10 + 16 * 20 + 8 * 40 + 4 * 80 + 2 * 160 + 1 * 320;
}
