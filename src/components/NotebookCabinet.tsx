import { useState } from 'react';
import { UnlockedHistoricalNote, Topic } from '../types.js';
import { BookMarked, Search, Calendar, Landmark, FileText, Award, Layers } from 'lucide-react';

interface NotebookCabinetProps {
  unlockedNotes: UnlockedHistoricalNote[];
  topics: Topic[];
}

export default function NotebookCabinet({ unlockedNotes, topics }: NotebookCabinetProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'Event' | 'Person' | 'Document' | 'Insight'>('all');

  const filteredNotes = unlockedNotes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.snippet.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === 'all' || note.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case 'Event':
        return {
          bg: 'bg-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]',
          badge: 'bg-white border border-charcoal text-charcoal',
          text: 'text-charcoal',
          icon: <Calendar className="w-3.5 h-3.5 text-revolutionary" id="cat-icon-event" />
        };
      case 'Person':
        return {
          bg: 'bg-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]',
          badge: 'bg-white border border-charcoal text-charcoal',
          text: 'text-charcoal',
          icon: <Landmark className="w-3.5 h-3.5 text-revolutionary" id="cat-icon-person" />
        };
      case 'Document':
        return {
          bg: 'bg-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]',
          badge: 'bg-white border border-charcoal text-charcoal',
          text: 'text-charcoal',
          icon: <FileText className="w-3.5 h-3.5 text-revolutionary" id="cat-icon-doc" />
        };
      case 'Insight':
      default:
        return {
          bg: 'bg-white border-2 border-charcoal hover:border-revolutionary shadow-[2px_2px_0px_0px_rgba(140,29,29,1)] hover:shadow-[4px_4px_0px_0px_rgba(140,29,29,1)]',
          badge: 'bg-revolutionary text-white border border-charcoal',
          text: 'text-revolutionary',
          icon: <Award className="w-3.5 h-3.5 text-white" id="cat-icon-insight" />
        };
    }
  };

  const topicMap = new Map(topics.map((t) => [t.id, t.title]));

  return (
    <div className="bg-white rounded-none border-2 border-charcoal p-6 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]" id="notebook-cabinet-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b-2 border-charcoal/10 pb-5" id="notebook-cabinet-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-parchment border border-charcoal rounded-none animate-pulse" id="notebook-title-icon-container">
            <BookMarked className="w-5 h-5 text-revolutionary" />
          </div>
          <div>
            <h2 className="font-serif italic font-black text-charcoal text-xl flex items-center gap-2">
              Socratic Scrapbook
            </h2>
            <p className="text-[10px] text-charcoal/50 font-mono font-bold uppercase tracking-wider">
              {unlockedNotes.length} historical cards unlocked online/offline
            </p>
          </div>
        </div>

        {/* Categories togglers */}
        <div className="flex flex-wrap gap-1.5" id="notebook-category-tabs">
          {(['all', 'Event', 'Person', 'Document', 'Insight'] as const).map((cat) => (
            <button
              key={cat}
              id={`notebook-cat-tab-${cat}`}
              onClick={() => setCategoryFilter(cat)}
              className={`text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-none border transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-revolutionary text-white border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
                  : 'bg-white text-charcoal border-charcoal/20 hover:bg-parchment'
              }`}
            >
              {cat === 'all' ? 'All Cards' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-6" id="notebook-search-box">
        <Search className="w-4 h-4 text-charcoal/40 absolute left-3 top-3.5" />
        <input
          type="text"
          id="notebook-search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search through unlocked notes, figures, and quotes..."
          className="w-full text-xs pl-10 pr-4 py-3 bg-parchment/20 border-2 border-charcoal focus:bg-white focus:outline-none focus:ring-1 focus:ring-revolutionary rounded-none transition-all font-sans font-medium text-charcoal"
        />
      </div>

      {filteredNotes.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-charcoal/20 rounded-none bg-parchment" id="notebook-empty-view">
          <Layers className="w-8 h-8 text-revolutionary mx-auto mb-3" />
          <p className="text-xs text-charcoal/60 font-semibold max-w-sm mx-auto leading-relaxed font-sans">
            {unlockedNotes.length === 0
              ? 'Your scrapbook is empty. Select a historical epoch and converse with a tutor to unlock critical cards!'
              : 'No cards match your current search constraints.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-h-[450px] overflow-y-auto pr-1" id="notebook-notes-grid">
          {filteredNotes.map((note) => {
            const theme = getCategoryTheme(note.category);
            const topicTitle = topicMap.get(note.topicId) || 'General';

            return (
              <div
                key={note.id}
                id={`sc-card-${note.id}`}
                className={`rounded-none p-4 flex flex-col justify-between transition-all duration-250 ${theme.bg}`}
              >
                <div id={`sc-note-head-${note.id}`}>
                  <div className="flex items-center justify-between gap-2 mb-3.5" id={`sc-note-tags-${note.id}`}>
                    <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-none flex items-center gap-1.5 ${theme.badge}`}>
                      {theme.icon}
                      {note.category}
                    </span>
                    <span className="text-[9px] font-mono font-bold text-charcoal/40" id={`sc-note-[timestamp]-${note.id}`}>
                      {new Date(note.unlockedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <h3 className="font-serif italic font-black text-charcoal text-sm mb-1.5 leading-snug" id={`sc-note-title-${note.id}`}>{note.title}</h3>
                  <p className="text-xs text-charcoal/80 leading-relaxed mb-3.5 font-sans font-medium" id={`sc-note-summary-${note.id}`}>{note.summary}</p>
                </div>

                <div className="border-t border-charcoal/10 pt-2.5 mt-auto" id={`sc-note-foot-${note.id}`}>
                  {note.snippet && (
                    <blockquote className="text-[11px] italic font-serif text-charcoal/90 bg-parchment-dark/60 p-2.5 rounded-none border-l-2 border-revolutionary mb-3.5 leading-relaxed" id={`sc-note-snippet-${note.id}`}>
                      "{note.snippet}"
                    </blockquote>
                  )}
                  <div className="flex items-center justify-between text-[9px] font-mono tracking-wide text-charcoal/40 font-bold" id={`sc-note-submeta-${note.id}`}>
                    <span className="truncate max-w-[150px]">{topicTitle}</span>
                    <span className="text-revolutionary uppercase tracking-wider text-[8px] font-black">RECORDED</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
