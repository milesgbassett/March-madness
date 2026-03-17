import { useMemo } from 'react';
import type { Region } from '../../types';
import { getBracketStructure, getTeamForSlot } from '../../utils/bracket';
import { ALL_TEAMS, getTeamById } from '../../data/teams';
import Matchup from './Matchup';

interface BracketViewProps {
  picks: Record<number, number | null>;
  onPick: (gameId: number, teamId: number) => void;
  isResult?: boolean;
  actualResults?: Record<number, number | null>;
}

const REGIONS: Region[] = ['East', 'West', 'South', 'Midwest'];
const ROUND_LABELS = ['Round of 64', 'Round of 32', 'Sweet 16', 'Elite 8'];

export default function BracketView({ picks, onPick, isResult, actualResults }: BracketViewProps) {
  const games = useMemo(() => getBracketStructure(), []);

  const getTeamsForGame = (gameId: number) => {
    const game = games[gameId];
    const topId = getTeamForSlot(game, 'top', picks, ALL_TEAMS);
    const bottomId = getTeamForSlot(game, 'bottom', picks, ALL_TEAMS);
    return {
      topTeam: topId != null ? getTeamById(topId) ?? null : null,
      bottomTeam: bottomId != null ? getTeamById(bottomId) ?? null : null,
    };
  };

  const renderRegion = (region: Region) => {
    const regionGames = games.filter(g => g.region === region);
    const rounds = [1, 2, 3, 4];

    return (
      <div key={region} className="mb-8">
        <h3 className={`text-lg font-bold mb-3 px-2 py-1 rounded ${
          isResult ? 'text-green-400' : 'text-gold'
        }`}>
          {region} Region
        </h3>
        <div className="flex gap-6 items-start bracket-scroll overflow-x-auto pb-4">
          {rounds.map(round => {
            const roundGames = regionGames.filter(g => g.round === round);
            if (roundGames.length === 0) return null;

            return (
              <div key={round} className="flex flex-col shrink-0">
                <div className="text-xs text-slate-500 mb-2 text-center font-medium">
                  {ROUND_LABELS[round - 1]}
                </div>
                <div className="flex flex-col justify-around h-full" style={{
                  gap: `${Math.pow(2, round - 1) * 12}px`,
                  paddingTop: `${(Math.pow(2, round - 1) - 1) * 22}px`,
                }}>
                  {roundGames.map(game => {
                    const { topTeam, bottomTeam } = getTeamsForGame(game.id);
                    return (
                      <Matchup
                        key={game.id}
                        gameId={game.id}
                        topTeam={topTeam}
                        bottomTeam={bottomTeam}
                        pick={picks[game.id] ?? null}
                        actualResult={actualResults?.[game.id]}
                        onPick={(teamId) => onPick(game.id, teamId)}
                        isResult={isResult}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Final Four + Championship
  const renderFinalFour = () => {
    const ffGames = games.filter(g => g.round === 5);
    const champGame = games.find(g => g.round === 6)!;

    const champTeams = getTeamsForGame(champGame.id);
    const champion = picks[champGame.id] != null ? getTeamById(picks[champGame.id]!) : null;

    return (
      <div className="mb-8">
        <h3 className={`text-lg font-bold mb-3 px-2 py-1 rounded ${
          isResult ? 'text-green-400' : 'text-gold'
        }`}>
          Final Four & Championship
        </h3>
        <div className="flex gap-8 items-center justify-center bracket-scroll overflow-x-auto pb-4">
          {/* Semifinal 1 */}
          <div className="flex flex-col shrink-0">
            <div className="text-xs text-slate-500 mb-2 text-center font-medium">Semifinal</div>
            {ffGames.map(game => {
              const { topTeam, bottomTeam } = getTeamsForGame(game.id);
              return (
                <div key={game.id} className="mb-4">
                  <div className="text-xs text-slate-600 mb-1 text-center">
                    {game.id === 60 ? 'East vs West' : 'South vs Midwest'}
                  </div>
                  <Matchup
                    gameId={game.id}
                    topTeam={topTeam}
                    bottomTeam={bottomTeam}
                    pick={picks[game.id] ?? null}
                    actualResult={actualResults?.[game.id]}
                    onPick={(teamId) => onPick(game.id, teamId)}
                    isResult={isResult}
                  />
                </div>
              );
            })}
          </div>

          {/* Championship */}
          <div className="flex flex-col items-center shrink-0">
            <div className="text-xs text-slate-500 mb-2 text-center font-medium">Championship</div>
            <Matchup
              gameId={champGame.id}
              topTeam={champTeams.topTeam}
              bottomTeam={champTeams.bottomTeam}
              pick={picks[champGame.id] ?? null}
              actualResult={actualResults?.[champGame.id]}
              onPick={(teamId) => onPick(champGame.id, teamId)}
              isResult={isResult}
            />
            {champion && (
              <div className={`mt-4 px-4 py-2 rounded-lg border-2 text-center font-bold ${
                isResult
                  ? 'border-green-500 bg-green-900/30 text-green-300'
                  : 'border-gold bg-gold/15 text-gold'
              }`}>
                🏆 {champion.name}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {REGIONS.map((region) => renderRegion(region))}
      </div>
      {renderFinalFour()}
    </div>
  );
}
