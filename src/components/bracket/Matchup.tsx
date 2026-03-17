import type { Team } from '../../types';
import TeamSlot from './TeamSlot';

interface MatchupProps {
  gameId: number;
  topTeam: Team | null;
  bottomTeam: Team | null;
  pick: number | null;
  actualResult?: number | null;
  onPick: (teamId: number) => void;
  isResult?: boolean;
}

export default function Matchup({ topTeam, bottomTeam, pick, actualResult, onPick, isResult }: MatchupProps) {
  const topSelected = pick != null && topTeam != null && pick === topTeam.id;
  const bottomSelected = pick != null && bottomTeam != null && pick === bottomTeam.id;

  // In bracket-editing mode, show if a team was eliminated in actual results
  const topEliminated = !isResult && actualResult != null && topTeam != null && actualResult !== topTeam.id;
  const bottomEliminated = !isResult && actualResult != null && bottomTeam != null && actualResult !== bottomTeam.id;

  return (
    <div className="flex flex-col gap-0.5 w-40">
      <TeamSlot
        team={topTeam}
        isSelected={topSelected}
        isEliminated={topEliminated}
        onClick={() => topTeam && onPick(topTeam.id)}
        isResult={isResult}
      />
      <TeamSlot
        team={bottomTeam}
        isSelected={bottomSelected}
        isEliminated={bottomEliminated}
        onClick={() => bottomTeam && onPick(bottomTeam.id)}
        isResult={isResult}
      />
    </div>
  );
}
