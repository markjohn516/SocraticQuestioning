import { Badge } from '../types.js';
import { Award, Zap, Compass, BookOpen, Star, HelpCircle } from 'lucide-react';

interface BadgeRackProps {
  unlockedBadgeIds: string[];
}

export const BADGES: Badge[] = [
  {
    id: 'welcome',
    title: 'Socratic Disciple',
    icon: 'compass',
    description: 'Began your educational journey to uncover the Socratic truth of Philippine History.',
    category: 'discussion'
  },
  {
    id: 'first_step',
    title: 'The First Spark',
    icon: 'zap',
    description: 'Successfully reached your first milestone in any historical topic.',
    category: 'topic'
  },
  {
    id: 'deep_thinker',
    title: 'Elite Thinker',
    icon: 'star',
    description: 'Challenged historical assumptions and unlocked a "Deep Insight" evaluation.',
    category: 'insight'
  },
  {
    id: 'scribe',
    title: 'The Scribe Academic',
    icon: 'book',
    description: 'Unlocked and referenced 3 or more historical scrapbook cards.',
    category: 'streak'
  }
];

export default function BadgeRack({ unlockedBadgeIds }: BadgeRackProps) {
  
  const getBadgeIcon = (iconName: string, isUnlocked: boolean) => {
    const className = `w-6 h-6 ${isUnlocked ? 'text-revolutionary' : 'text-charcoal/30'}`;
    switch (iconName) {
      case 'compass':
        return <Compass className={className} id="badge-icon-comp" />;
      case 'zap':
        return <Zap className={className} id="badge-icon-zp" />;
      case 'star':
        return <Star className={className} id="badge-icon-str" />;
      case 'book':
        return <BookOpen className={className} id="badge-icon-bk" />;
      default:
        return <HelpCircle className={className} id="badge-icon-def" />;
    }
  };

  return (
    <div className="bg-white rounded-none border-2 border-charcoal p-6 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]" id="badge-rack-card">
      <div className="flex items-center gap-3.5 mb-6" id="badge-rack-head">
        <div className="p-2.5 bg-parchment-dark border border-charcoal rounded-none" id="badge-rack-icon-container">
          <Award className="w-5 h-5 text-charcoal" />
        </div>
        <div>
          <h2 className="font-serif italic font-black text-charcoal text-lg flex items-center gap-2">
            Academic Credentials
          </h2>
          <p className="text-[10px] text-charcoal/50 font-mono uppercase tracking-widest font-black">
            {unlockedBadgeIds.length} of {BADGES.length} credentials unlocked
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4" id="badge-rack-grid">
        {BADGES.map((badge) => {
          const isUnlocked = unlockedBadgeIds.includes(badge.id);

          return (
            <div
              key={badge.id}
              id={`badge-cell-${badge.id}`}
              className={`rounded-none border-2 p-4 flex flex-col items-center text-center transition-all duration-200 relative ${
                isUnlocked
                  ? 'border-charcoal bg-parchment shadow-[2px_2px_0px_0px_rgba(140,29,29,1)]'
                  : 'border-charcoal/20 bg-white opacity-40'
              }`}
            >
              {/* Gold light overlay for unlocked */}
              {isUnlocked && (
                <div className="absolute top-2.5 right-2.5 flex items-center justify-center w-2.5 h-2.5 rounded-none bg-revolutionary border border-charcoal animate-pulse" />
              )}

              <div className={`p-3 rounded-none mb-3 flex items-center justify-center border ${
                isUnlocked ? 'bg-white border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]' : 'bg-parchment/40 border-transparent'
              }`} id={`badge-icon-wrapper-${badge.id}`}>
                {getBadgeIcon(badge.icon, isUnlocked)}
              </div>

              <h4 className={`text-xs font-serif font-black ${isUnlocked ? 'text-charcoal' : 'text-charcoal/40'}`} id={`badge-title-${badge.id}`}>
                {badge.title}
              </h4>
              <p className="text-[10px] text-charcoal/70 leading-relaxed mt-1 font-sans font-medium" id={`badge-desc-${badge.id}`}>
                {badge.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
