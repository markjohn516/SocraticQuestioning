import React, { useState } from 'react';
import { StudentProfile, GradeLevel } from '../types.js';
import { User, School, Sparkles, Loader2 } from 'lucide-react';

interface StudentProfileFormProps {
  currentProfile: StudentProfile;
  onUpdate: (fields: { name: string; grade_level: GradeLevel }) => Promise<void>;
}

export default function StudentProfileForm({ currentProfile, onUpdate }: StudentProfileFormProps) {
  const [name, setName] = useState(currentProfile.name);
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>(currentProfile.grade_level);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    setNotification(null);
    try {
      await onUpdate({
        name: name.trim(),
        grade_level: gradeLevel
      });
      setNotification('Academic credentials saved successfully!');
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error(err);
      setNotification('Failed to update credentials.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-none border-2 border-charcoal p-6 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]" id="profile-form-card">
      <div className="flex items-center gap-3.5 mb-6" id="profile-form-head">
        <div className="p-2.5 bg-parchment-dark border border-charcoal rounded-none" id="profile-form-icon-container">
          <School className="w-5 h-5 text-revolutionary" />
        </div>
        <div>
          <h2 className="font-serif italic font-black text-charcoal text-lg flex items-center gap-2">
            Academic Profile
          </h2>
          <p className="text-[10px] text-charcoal/50 font-mono font-bold uppercase tracking-wider">
            Customize history level & feedback perspectives
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" id="profile-form-element">
        {/* Student Name */}
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/50 block mb-1.5" htmlFor="student-name-input">
            Student / Scholar Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-charcoal/50 absolute left-3 top-3.5" />
            <input
              type="text"
              id="student-name-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Isagani, Maria"
              maxLength={25}
              className="w-full text-xs pl-10 pr-4 py-3 bg-parchment/20 border-2 border-charcoal focus:bg-white focus:outline-none focus:ring-1 focus:ring-revolutionary rounded-none transition-all font-sans font-medium text-charcoal"
            />
          </div>
        </div>

        {/* Grade Level Selector */}
        <div>
          <label className="text-[10px] font-black uppercase tracking-widest text-charcoal/50 block mb-2.5">
            Target Educational Depth
          </label>
          <div className="grid grid-cols-3 gap-3.5" id="grade-level-selectors">
            {([
              { id: 'high_school', label: 'High School', desc: 'Fundamental historical inquiries' },
              { id: 'college', label: 'College', desc: 'Complex historiographical analyses' },
              { id: 'enthusiast', label: 'Enthusiast', desc: 'Elite deep argumentative debate' }
            ] as const).map((level) => {
              const active = gradeLevel === level.id;
              return (
                <button
                  type="button"
                  key={level.id}
                  id={`grade-btn-${level.id}`}
                  onClick={() => setGradeLevel(level.id)}
                  className={`p-3 rounded-none border-2 text-left transition-all flex flex-col justify-between h-24 cursor-pointer ${
                    active
                      ? 'border-charcoal bg-revolutionary text-white shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
                      : 'border-charcoal/20 bg-white text-charcoal hover:bg-parchment hover:border-charcoal'
                  }`}
                >
                  <span className="font-serif font-black italic text-xs leading-none">{level.label}</span>
                  <span className={`text-[9px] leading-snug mt-1 font-sans font-medium ${active ? 'text-white' : 'text-charcoal/60'}`}>
                    {level.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          id="profile-save-btn"
          disabled={isSaving || !name.trim()}
          className="w-full mt-2 bg-revolutionary text-white border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:bg-charcoal hover:text-white rounded-none font-black uppercase tracking-widest text-[11px] py-3.5 transition-colors cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving academic credentials...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-white" /> Save & Update Tutor Profile
            </>
          )}
        </button>

        {notification && (
          <p className="text-[10px] text-center text-emerald-850 font-black uppercase tracking-wider bg-emerald-50 border border-emerald-300 py-2.5 rounded-none" id="profile-notification">
            {notification}
          </p>
        )}
      </form>
    </div>
  );
}
