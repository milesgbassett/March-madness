import { useApp } from '../context/AppContext';
import BracketView from '../components/bracket/BracketView';

export default function ResultsPage() {
  const { results, setResult } = useApp();
  const entered = Object.values(results.picks).filter(v => v != null).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Enter Actual Results</h2>
          <p className="text-sm text-slate-400 mt-1">
            Click teams to record the actual winners as games are played.
            All your brackets will be scored against these results.
          </p>
        </div>
        <div className="text-sm text-slate-400">
          Games decided: <span className="text-green-400 font-semibold">{entered}/63</span>
        </div>
      </div>

      <BracketView
        picks={results.picks}
        onPick={(gameId, teamId) => setResult(gameId, teamId)}
        isResult
      />
    </div>
  );
}
