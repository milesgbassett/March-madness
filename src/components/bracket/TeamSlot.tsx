import type { Team } from '../../types';

interface TeamSlotProps {
  team: Team | null;
  isSelected: boolean;
  isEliminated?: boolean;
  onClick?: () => void;
  isResult?: boolean;
}

export default function TeamSlot({ team, isSelected, isEliminated, onClick, isResult }: TeamSlotProps) {
  if (!team) {
    return (
      <div className="h-8 flex items-center px-2 bg-navy-800/50 border border-navy-700/50 rounded text-sm text-slate-500 italic">
        TBD
      </div>
    );
  }

  const selectedColor = isResult
    ? 'bg-green-900/40 border-green-500 text-green-300'
    : 'bg-gold/15 border-gold text-gold';

  const baseClasses = 'h-8 flex items-center gap-1.5 px-2 rounded text-sm transition-all cursor-pointer select-none border';

  const classes = isSelected
    ? `${baseClasses} ${selectedColor} font-semibold`
    : isEliminated
    ? `${baseClasses} bg-navy-800/30 border-navy-700/30 text-slate-600 line-through`
    : `${baseClasses} bg-navy-800 border-navy-700 text-slate-200 hover:border-slate-500 hover:bg-navy-700`;

  return (
    <div className={classes} onClick={onClick}>
      <span className={`text-xs font-bold w-5 text-center shrink-0 ${isSelected ? '' : 'text-slate-400'}`}>
        {team.seed}
      </span>
      <span className="truncate">{team.name}</span>
    </div>
  );
}
