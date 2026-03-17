import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getBracketStructure } from '../utils/bracket';
import { scoreAllBrackets, ROUND_NAMES, POINTS_PER_ROUND, getTotalPossiblePoints } from '../utils/scoring';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const { brackets, results } = useApp();
  const navigate = useNavigate();
  const games = useMemo(() => getBracketStructure(), []);
  const scores = useMemo(
    () => scoreAllBrackets(brackets, results, games),
    [brackets, results, games]
  );

  const totalPossible = getTotalPossiblePoints();
  const gamesDecided = Object.values(results.picks).filter(v => v != null).length;

  if (brackets.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">📊</div>
        <h2 className="text-2xl text-white mb-2">No brackets to rank</h2>
        <p className="text-slate-400 mb-4">Create some brackets first, then come back to see the leaderboard.</p>
        <button
          onClick={() => navigate('/')}
          className="text-gold hover:underline"
        >
          Go to Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Leaderboard</h2>
          <p className="text-sm text-slate-400 mt-1">
            {gamesDecided}/63 games decided &middot; Max total points: {totalPossible}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-navy-800 border border-navy-700 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-700 text-slate-400">
                <th className="text-left px-4 py-3 w-12">#</th>
                <th className="text-left px-4 py-3">Bracket</th>
                <th className="text-right px-4 py-3">Score</th>
                <th className="text-right px-4 py-3">Correct</th>
                <th className="text-right px-4 py-3">Max Possible</th>
                {ROUND_NAMES.map((name, i) => (
                  <th key={i} className="text-right px-3 py-3 hidden lg:table-cell">
                    <div className="text-xs">{name}</div>
                    <div className="text-xs text-slate-600">{POINTS_PER_ROUND[i]}pts</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scores.map((score, rank) => {
                const pct = totalPossible > 0 ? (score.totalScore / totalPossible) * 100 : 0;
                return (
                  <tr
                    key={score.bracketId}
                    className="border-b border-navy-700/50 hover:bg-navy-700/30 cursor-pointer transition-colors"
                    onClick={() => navigate(`/bracket/${score.bracketId}`)}
                  >
                    <td className="px-4 py-3 text-lg">
                      {rank < 3 ? MEDALS[rank] : <span className="text-slate-500">{rank + 1}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-white font-medium">{score.bracketName}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-20 h-1.5 bg-navy-700 rounded-full overflow-hidden hidden sm:block">
                          <div
                            className="h-full bg-gold rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-gold font-bold">{score.totalScore}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-green-400">{score.correctPicks}</span>
                      <span className="text-slate-600">/{score.totalDecided}</span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-300">{score.maxPossible}</td>
                    {score.roundScores.map((rs, i) => (
                      <td key={i} className="px-3 py-3 text-right hidden lg:table-cell">
                        <span className={rs > 0 ? 'text-gold' : 'text-slate-600'}>{rs}</span>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {gamesDecided === 0 && (
        <div className="mt-6 bg-navy-800/50 border border-navy-700 rounded-xl p-6 text-center text-slate-400">
          <p>No results entered yet. Head to the <button onClick={() => navigate('/results')} className="text-green-400 hover:underline">Results page</button> to start entering game outcomes.</p>
        </div>
      )}
    </div>
  );
}
