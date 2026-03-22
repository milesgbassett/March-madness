import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getBracketStructure } from '../utils/bracket';
import { scoreBracket } from '../utils/scoring';

export default function HomePage() {
  const { brackets, results, createBracket, duplicateBracket, deleteBracket } = useApp();
  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const navigate = useNavigate();
  const games = getBracketStructure();

  const handleCreate = () => {
    const name = newName.trim() || `Bracket ${brackets.length + 1}`;
    const bracket = createBracket(name);
    setNewName('');
    setShowCreate(false);
    navigate(`/bracket/${bracket.id}`);
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      deleteBracket(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const totalPicks = (picks: Record<number, number | null>) =>
    Object.values(picks).filter(v => v != null).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">March Madness 2026</h1>
        <p className="text-slate-400">
          Create multiple brackets, enter results, and see which one wins!
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gold">{brackets.length}</div>
          <div className="text-sm text-slate-400">Brackets</div>
        </div>
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400">
            {Object.values(results.picks).filter(v => v != null).length}
          </div>
          <div className="text-sm text-slate-400">Results Entered</div>
        </div>
        <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-white">63</div>
          <div className="text-sm text-slate-400">Total Games</div>
        </div>
      </div>

      {/* Create Bracket */}
      <div className="mb-6">
        {!showCreate ? (
          <button
            onClick={() => setShowCreate(true)}
            className="w-full bg-gold/20 border-2 border-dashed border-gold/40 text-gold rounded-xl p-4 text-lg font-medium hover:bg-gold/30 transition-colors"
          >
            + Create New Bracket
          </button>
        ) : (
          <div className="bg-navy-800 border border-navy-700 rounded-xl p-4 flex gap-3">
            <input
              autoFocus
              type="text"
              placeholder="Bracket name (e.g., 'My Chalk Bracket')"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              className="flex-1 bg-navy-900 border border-navy-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-gold"
            />
            <button
              onClick={handleCreate}
              className="bg-gold text-navy-900 px-6 py-2 rounded-lg font-semibold hover:bg-gold-light transition-colors"
            >
              Create
            </button>
            <button
              onClick={() => { setShowCreate(false); setNewName(''); }}
              className="text-slate-400 hover:text-white px-3 py-2"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Bracket List */}
      {brackets.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <div className="text-5xl mb-4">🏀</div>
          <p className="text-lg">No brackets yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {brackets.map(bracket => {
            const score = scoreBracket(bracket, results, games);
            const picks = totalPicks(bracket.picks);
            const pct = Math.round((picks / 63) * 100);

            return (
              <div
                key={bracket.id}
                className="bg-navy-800 border border-navy-700 rounded-xl p-4 hover:border-navy-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => navigate(`/bracket/${bracket.id}`)}
                  >
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-white">{bracket.name}</h3>
                      <span className="text-xs bg-navy-700 text-slate-400 px-2 py-0.5 rounded-full">
                        {picks}/63 picks ({pct}%)
                      </span>
                    </div>
                    <div className="flex gap-4 mt-1 text-sm text-slate-400">
                      <span>Score: <span className="text-gold font-semibold">{score.totalScore}</span></span>
                      <span>Correct: <span className="text-green-400">{score.correctPicks}/{score.totalDecided}</span></span>
                      <span>Max possible: <span className="text-slate-300">{score.maxPossible}</span></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/bracket/${bracket.id}`)}
                      className="text-sm bg-navy-700 text-slate-300 px-4 py-2 rounded-lg hover:bg-navy-600 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        const dup = duplicateBracket(bracket.id);
                        if (dup) navigate(`/bracket/${dup.id}`);
                      }}
                      className="text-sm bg-navy-700 text-slate-300 px-4 py-2 rounded-lg hover:bg-navy-600 transition-colors"
                      title="Duplicate bracket"
                    >
                      Duplicate
                    </button>
                    <button
                      onClick={() => handleDelete(bracket.id)}
                      className={`text-sm px-4 py-2 rounded-lg transition-colors ${
                        deleteConfirm === bracket.id
                          ? 'bg-red-600 text-white'
                          : 'bg-navy-700 text-slate-400 hover:text-red-400 hover:bg-navy-600'
                      }`}
                    >
                      {deleteConfirm === bracket.id ? 'Confirm?' : 'Delete'}
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3 h-1.5 bg-navy-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gold rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
