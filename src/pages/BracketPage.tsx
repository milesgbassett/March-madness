import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import BracketView from '../components/bracket/BracketView';
import { getBracketStructure } from '../utils/bracket';
import { scoreBracket } from '../utils/scoring';

export default function BracketPage() {
  const { id } = useParams<{ id: string }>();
  const { getBracket, makePick, renameBracket, results, duplicateBracket } = useApp();
  const navigate = useNavigate();
  const bracket = getBracket(id!);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');

  if (!bracket) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl text-white mb-4">Bracket not found</h2>
        <button
          onClick={() => navigate('/')}
          className="text-gold hover:underline"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const games = getBracketStructure();
  const score = scoreBracket(bracket, results, games);
  const picks = Object.values(bracket.picks).filter(v => v != null).length;

  const handleRename = () => {
    if (editName.trim()) {
      renameBracket(bracket.id, editName.trim());
    }
    setEditing(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-slate-400 hover:text-white text-sm"
          >
            ← Back
          </button>
          {editing ? (
            <div className="flex items-center gap-2">
              <input
                autoFocus
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') setEditing(false); }}
                className="bg-navy-800 border border-navy-700 rounded px-3 py-1 text-white focus:outline-none focus:border-gold"
              />
              <button onClick={handleRename} className="text-gold text-sm">Save</button>
            </div>
          ) : (
            <h2
              className="text-2xl font-bold text-white cursor-pointer hover:text-gold transition-colors"
              onClick={() => { setEditing(true); setEditName(bracket.name); }}
              title="Click to rename"
            >
              {bracket.name}
            </h2>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-slate-400">
            Picks: <span className="text-white font-semibold">{picks}/63</span>
          </span>
          <span className="text-slate-400">
            Score: <span className="text-gold font-semibold">{score.totalScore}</span>
          </span>
          <span className="text-slate-400">
            Correct: <span className="text-green-400 font-semibold">{score.correctPicks}/{score.totalDecided}</span>
          </span>
          <button
            onClick={() => {
              const dup = duplicateBracket(bracket.id);
              if (dup) navigate(`/bracket/${dup.id}`);
            }}
            className="bg-navy-700 text-slate-300 px-3 py-1.5 rounded-lg hover:bg-navy-600 transition-colors"
          >
            Duplicate
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-500 mb-4">
        Click on a team to pick them as the winner of that matchup. Picks cascade through the bracket.
      </p>

      <BracketView
        picks={bracket.picks}
        onPick={(gameId, teamId) => makePick(bracket.id, gameId, teamId)}
        actualResults={results.picks}
      />
    </div>
  );
}
