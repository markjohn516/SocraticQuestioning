import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Tv, 
  Sparkles, 
  History, 
  Trash2, 
  User, 
  FolderPlus, 
  Award, 
  Send, 
  Compass, 
  ChevronRight, 
  ArrowLeft, 
  CheckCircle, 
  Menu,
  HelpCircle,
  Clock,
  X,
  FileText
} from 'lucide-react';

import { 
  GradeLevel, 
  TutorPersonaId, 
  Topic, 
  StudentProfile, 
  SocraticSession, 
  ChatMessage 
} from './types.js';

import { TOPICS, TUTOR_PERSONAS } from './topics.js';
import TutorHub from './components/TutorHub.js';
import NotebookCabinet from './components/NotebookCabinet.js';
import BadgeRack from './components/BadgeRack.js';
import StudentProfileForm from './components/StudentProfileForm.js';

export default function App() {
  // Profiles & Stats state
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSection, setSelectedSection] = useState<'dashboard' | 'scrapbook' | 'achievements' | 'profile'>('dashboard');

  // Topic Selection configurations
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [chosenTutorId, setChosenTutorId] = useState<TutorPersonaId>('rizal');

  // Active Chat states
  const [activeSession, setActiveSession] = useState<SocraticSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [studentInput, setStudentInput] = useState('');
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Rewards/Disclosures Modals
  const [unlockedNoteReward, setUnlockedNoteReward] = useState<any | null>(null);
  const [openedMilestone, setOpenedMilestone] = useState<any | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial Boot loader
  useEffect(() => {
    fetchProfile();
    fetchSessions();
  }, []);

  // Sync scroll on chat increase
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSubmitting]);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/profile');
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error('Failed to retrieve student profile:', err);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      const data = await res.json();
      setSessions(data);
    } catch (err) {
      console.error('Failed to retrieve socratic sessions:', err);
    }
  };

  const updateProfileFields = async (fields: { name: string; grade_level: GradeLevel }) => {
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields)
      });
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error('Failed to save profile fields:', err);
    }
  };

  const handleStartSession = async (topicId: string, tutorId: TutorPersonaId) => {
    setIsLoadingSession(true);
    const uniqueSessionId = `session_${Date.now()}`;
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: uniqueSessionId,
          topicId,
          tutorId
        })
      });
      const data = await res.json();
      
      setActiveSession(data.session);
      setMessages([data.openingMessage]);
      setSelectedTopic(null); // Close drawer
      fetchSessions();
      fetchProfile(); // Streak updates
    } catch (err) {
      console.error('Failed to initialize socratic session:', err);
    } finally {
      setIsLoadingSession(false);
    }
  };

  const handleResumeSession = async (session: any) => {
    setIsLoadingSession(true);
    try {
      const res = await fetch(`/api/sessions/${session.id}/messages`);
      const data = await res.json();
      setActiveSession({
        id: session.id,
        topic_id: session.topic_id,
        tutor_id: session.tutor_id,
        status: session.status,
        progress_milestones: session.progress_milestones,
        created_at: session.created_at
      });
      setMessages(data);
    } catch (err) {
      console.error('Failed to resume session:', err);
    } finally {
      setIsLoadingSession(false);
    }
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering resume on click
    if (!confirm('Are you sure you want to delete this historical Socratic study path?')) return;

    try {
      await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
      fetchSessions();
      if (activeSession?.id === id) {
        setActiveSession(null);
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentInput.trim() || !activeSession || isSubmitting) return;

    const userInput = studentInput.trim();
    setStudentInput('');
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/sessions/${activeSession.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userInput })
      });
      const data = await res.json();

      // Append student message and tutor Response immediately
      setMessages((prev) => [...prev, data.userMessage, data.tutorMessage]);
      
      // Update local profile stats from evaluation gains
      if (data.profile) {
        setProfile(data.profile);
      }

      // Check milestones/notebook awards
      if (data.evaluation.milestoneUnlocked) {
        setOpenedMilestone(data.evaluation.milestoneUnlocked);
      }

      if (data.evaluation.newlyUnlockedNote) {
        setUnlockedNoteReward(data.evaluation.newlyUnlockedNote);
      }

      // Sync active session status & milestone updates
      setActiveSession((prev) => {
        if (!prev) return null;
        const updatedMilestones = prev.progress_milestones ? JSON.parse(prev.progress_milestones) : [];
        if (data.evaluation.milestoneUnlocked && !updatedMilestones.includes(data.evaluation.milestoneUnlocked.id)) {
          updatedMilestones.push(data.evaluation.milestoneUnlocked.id);
        }
        return {
          ...prev,
          status: data.sessionStatus,
          progress_milestones: JSON.stringify(updatedMilestones)
        };
      });

      fetchSessions();
    } catch (err) {
      console.error('Evaluation processing failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestClue = () => {
    if (isSubmitting || !activeSession) return;
    setStudentInput('Master, can you guide my reasoning with an alternative Socratic clue or perspective about this dilemma?');
  };

  const activeTopicDetails = activeSession 
    ? TOPICS.find((t) => t.id === activeSession.topic_id) 
    : null;

  const currentTutor = activeSession 
    ? TUTOR_PERSONAS[activeSession.tutor_id] 
    : TUTOR_PERSONAS.rizal;

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Beginner': return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Intermediate': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Advanced': return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-neutral-50 text-neutral-700 border-neutral-200';
    }
  };

  const getThemeColorClasses = (theme: string) => {
    switch (theme) {
      case 'emerald': return { text: 'text-emerald-700', bg: 'bg-emerald-500', fill: 'bg-emerald-50 border-emerald-100' };
      case 'amber': return { text: 'text-amber-700', bg: 'bg-amber-500', fill: 'bg-amber-50 border-amber-100' };
      case 'sky': return { text: 'text-sky-700', bg: 'bg-sky-500', fill: 'bg-sky-50 border-sky-100' };
      case 'rose': return { text: 'text-rose-700', bg: 'bg-rose-500', fill: 'bg-rose-50 border-rose-100' };
      case 'violet': return { text: 'text-violet-700', bg: 'bg-violet-500', fill: 'bg-violet-50 border-violet-100' };
      case 'blue': return { text: 'text-blue-700', bg: 'bg-blue-500', fill: 'bg-blue-50 border-blue-100' };
      default: return { text: 'text-neutral-700', bg: 'bg-neutral-500', fill: 'bg-neutral-50 border-neutral-100' };
    }
  };

  const formatGradeString = (lvl?: GradeLevel) => {
    if (!lvl) return '';
    return lvl.split('_').map(w => w.toUpperCase()).join(' ');
  };

  return (
    <div className="min-h-screen bg-parchment text-charcoal flex flex-col font-sans" id="application-layout-root">
      
      {/* 1. HEADER SECTION */}
      <header className="sticky top-0 z-40 bg-parchment-dark text-charcoal border-b-2 border-charcoal/70" id="global-navbar">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => { setActiveSession(null); setSelectedSection('dashboard'); }} id="logo-block">
            <div className="w-10 h-10 bg-revolutionary flex items-center justify-center text-white font-bold text-xl rounded-sm shrink-0 transition-transform group-hover:scale-105">
              Σ
            </div>
            <div>
              <h1 className="font-serif italic font-black text-xl tracking-tight leading-none text-charcoal group-hover:underline">
                Socratic Philippine History Tutor
              </h1>
              <p className="text-[10px] text-charcoal/60 font-mono tracking-widest mt-1 uppercase">
                Active Inquiry School • SQLite Persistent
              </p>
            </div>
          </div>

          {/* Academic Stats summary cards */}
          {profile && (
            <div className="flex items-center gap-3.5 flex-wrap" id="header-student-stats">
              
              {/* Score card */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-parchment border border-charcoal/30 rounded-none shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]" id="stat-score-chip">
                <span className="text-[9px] text-charcoal/60 uppercase font-black tracking-wider font-mono">Academic Score</span>
                <span className="text-xs font-black font-mono text-revolutionary animate-pulse" id="header-stat-score">{profile.score}</span>
              </div>

              {/* Streak card */}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-parchment border border-charcoal/30 rounded-none shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]" id="stat-streak-chip">
                <span className="text-[9px] text-charcoal/60 uppercase font-black tracking-wider font-mono">Daily Streak</span>
                <span className="text-xs font-black font-mono text-revolutionary flex items-center gap-1" id="header-stat-streak">
                  🔥 {profile.streak}
                </span>
              </div>

              {/* Critical Thinking Index */}
              <div className="flex flex-col px-3 py-1 bg-parchment border border-charcoal/30 rounded-none min-w-[130px] shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]" id="stat-index-chip">
                <div className="flex justify-between items-center text-[9px] font-mono font-black text-charcoal/70">
                  <span>THINKING INDEX</span>
                  <span className="text-revolutionary">{profile.critical_index}%</span>
                </div>
                <div className="w-full bg-parchment-dark h-1.5 border border-charcoal/20 overflow-hidden mt-1">
                  <div 
                    className="bg-revolutionary h-full transition-all duration-300" 
                    id="header-stat-index-bar"
                    style={{ width: `${profile.critical_index}%` }} 
                  />
                </div>
              </div>

            </div>
          )}

        </div>
      </header>

      {/* 2. SUB-BAR NAVIGATION */}
      {!activeSession && (
        <nav className="bg-parchment border-b border-charcoal/30 py-2.5 sticky top-[72px] sm:top-[68px] z-30" id="sub-navigation">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 overflow-x-auto">
            {([
              { id: 'dashboard', label: 'Dashboard Hub', icon: <Tv className="w-4 h-4" /> },
              { id: 'scrapbook', label: 'My Scrapbook', icon: <BookOpen className="w-4 h-4" /> },
              { id: 'achievements', label: 'Academic Credentials', icon: <Award className="w-4 h-4" /> },
              { id: 'profile', label: 'Educational Options', icon: <User className="w-4 h-4" /> }
            ] as const).map((sec) => (
              <button
                key={sec.id}
                id={`subnav-tab-${sec.id}`}
                onClick={() => setSelectedSection(sec.id)}
                className={`flex items-center gap-2 px-4 py-2 text-[11px] font-black uppercase tracking-widest rounded-none border transition-all whitespace-nowrap cursor-pointer ${
                  selectedSection === sec.id
                    ? 'bg-revolutionary text-white border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
                    : 'text-charcoal/60 border-transparent hover:bg-parchment-dark hover:text-charcoal hover:border-charcoal/20'
                }`}
              >
                {sec.icon}
                {sec.label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* 3. MAIN CONTAINER CONTENT */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6" id="main-content-canvas">
        <AnimatePresence mode="wait">
          
          {/* =======================================================
              LEARNING DESK: Active Socratic Chat is ongoing
             ======================================================= */}
          {activeSession ? (
            <motion.div
              key="learning_desk"
              id="learning-desk-container"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] min-h-[500px]"
            >
              
              {/* Left Column: Socratic Chat console (9 of 12) */}
              <div className="lg:col-span-8 flex flex-col bg-white border-2 border-charcoal rounded-none overflow-hidden shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]" id="chat-terminal-col">
                
                {/* Chat Terminal Header */}
                <div className="px-5 py-4 bg-parchment-dark text-charcoal flex items-center justify-between border-b-2 border-charcoal" id="chat-terminal-header">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => { setActiveSession(null); fetchSessions(); }}
                      className="p-1 px-3 text-xs text-charcoal hover:bg-charcoal hover:text-white bg-white border-2 border-charcoal cursor-pointer rounded-none font-black uppercase tracking-wider flex items-center gap-1 transition-colors"
                      id="close-learning-desk-btn"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back
                    </button>
                    <div>
                      <h2 className="font-serif italic font-bold text-sm tracking-tight text-charcoal" id="chat-title-txt">{activeTopicDetails?.title}</h2>
                      <p className="text-[10px] text-charcoal/70 flex items-center gap-1 font-mono uppercase tracking-wider font-bold">
                        <Clock className="w-3 h-3 text-revolutionary" /> Session with <span className="text-revolutionary font-black">{currentTutor.name}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-none border-2 ${
                    activeSession.status === 'completed'
                      ? 'bg-revolutionary text-white border-charcoal'
                      : 'bg-white text-charcoal border-charcoal'
                  }`} id="learning-session-badge">
                    {activeSession.status === 'completed' ? '🎓 EXPERIENCED' : '⚔️ DIALOGUE'}
                  </span>
                </div>

                {/* Discussions Log */}
                <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-parchment/60" id="chat-scroller">
                  {messages.map((msg, index) => {
                    const isTutor = msg.sender === 'tutor';
                    return (
                      <div
                        key={index}
                        id={`chat-msg-${msg.id || index}`}
                        className={`flex gap-3.5 ${isTutor ? 'justify-start' : 'justify-end'}`}
                      >
                        {isTutor && (
                          <div className={`w-9 h-9 border-2 border-charcoal bg-revolutionary flex items-center justify-center text-white shrink-0 shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] rounded-none`} id={`chat-tutor-avatar-${index}`}>
                            <span className="font-serif font-black text-sm">{currentTutor.name[4]}</span>
                          </div>
                        )}

                        <div className={`max-w-[85%] flex flex-col ${isTutor ? 'items-start' : 'items-end'}`}>
                          
                          {/* Chat bubble body */}
                          <div className={`p-4 rounded-none text-xs md:text-sm leading-relaxed border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] ${
                            isTutor
                              ? 'bg-white text-charcoal'
                              : 'bg-charcoal text-white shadow-[2px_2px_0px_0px_rgba(140,29,29,1)]'
                          }`} id={`chat-bubble-${index}`}>
                            {msg.content}
                          </div>

                          {/* Evaluation tag label (Tutor responses only) */}
                          {isTutor && msg.status && (
                            <div className="flex items-center gap-1.5 mt-2.5" id={`chat-eval-wrapper-${index}`}>
                              <span className={`text-[8px] uppercase tracking-widest font-black rounded-none px-2 py-1 border-2 flex items-center gap-1 ${
                                msg.status === 'deep_insight'
                                  ? 'bg-revolutionary text-white border-charcoal'
                                  : msg.status === 'understanding'
                                  ? 'bg-emerald-50 text-emerald-900 border-charcoal'
                                  : msg.status === 'partial_understanding'
                                  ? 'bg-amber-50 text-amber-900 border-charcoal'
                                  : msg.status === 'misconception'
                                  ? 'bg-rose-50 text-rose-900 border-charcoal'
                                  : 'bg-white text-charcoal border-charcoal'
                              }`} id={`chat-eval-badge-${index}`}>
                                {msg.status === 'deep_insight' && '👑 Deep Insight'}
                                {msg.status === 'understanding' && '🎯 Accurate understanding'}
                                {msg.status === 'partial_understanding' && '💡 Approaching Insight'}
                                {msg.status === 'misconception' && '❓ Myth Debunked'}
                                {msg.status === 'struggle' && '📚 Helpful Clue'}
                              </span>

                              {msg.fyi_title && (
                                <span className="text-[9px] font-mono text-charcoal/50 font-bold uppercase tracking-wider" id={`chat-eval-title-${index}`}>
                                  • FOCUS: {msg.fyi_title}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Timestamp details */}
                          <span className="text-[9px] text-charcoal/40 mt-1 leading-none font-mono" id={`chat-time-${index}`}>
                            {new Date(msg.timestamp).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                          </span>

                        </div>
                      </div>
                    );
                  })}

                  {/* Typing placeholder animation */}
                  {isSubmitting && (
                    <div className="flex gap-3.5 justify-start" id="chat-typing-placeholder">
                      <div className="w-9 h-9 border-2 border-charcoal bg-revolutionary flex items-center justify-center text-white shrink-0 shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] rounded-none">
                        <span className="font-serif font-black text-sm">{currentTutor.name[4]}</span>
                      </div>
                      <div className="flex flex-col items-start max-w-[80%]">
                        <div className="bg-white border-2 border-charcoal p-4 rounded-none text-xs text-charcoal/70 flex items-center gap-2">
                          <span className="animate-bounce">●</span>
                          <span className="animate-bounce [animation-delay:0.2s]">●</span>
                          <span className="animate-bounce [animation-delay:0.4s]">●</span>
                          <span className="italic ml-1">Tutor advisor evaluates argument...</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Interactive Input form */}
                <div className="border-t-2 border-charcoal p-4 bg-white" id="chat-input-bar">
                  <form onSubmit={handleSubmitAnswer} className="space-y-3">
                    
                    <div className="flex gap-2.5">
                      <textarea
                        value={studentInput}
                        onChange={(e) => setStudentInput(e.target.value)}
                        placeholder={`Address ${currentTutor.name}'s query in detailed historical perspectives...`}
                        disabled={isSubmitting || activeSession.status === 'completed'}
                        id="student-answer-textarea"
                        rows={2}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmitAnswer(e);
                          }
                        }}
                        className="flex-1 text-xs md:text-sm p-3.5 bg-parchment/30 hover:bg-parchment/60 focus:bg-white border-2 border-charcoal focus:outline-none focus:ring-1 focus:ring-revolutionary rounded-none resize-none transition-all disabled:opacity-50 font-sans font-medium text-charcoal"
                      />

                      <button
                        type="submit"
                        disabled={isSubmitting || !studentInput.trim() || activeSession.status === 'completed'}
                        className="bg-revolutionary text-white p-4 rounded-none border-2 border-charcoal shadow-[2px_2px_0px_0px_rgba(26,26,26,1)] hover:bg-charcoal hover:text-white hover:translate-x-[1px] hover:translate-y-[1px] disabled:bg-neutral-200 disabled:shadow-none disabled:translate-y-0 transition-all shrink-0 aspect-square flex items-center justify-center cursor-pointer"
                        id="send-answer-btn"
                      >
                        <Send className="w-5 h-5 text-white" />
                      </button>
                    </div>

                    <div className="flex justify-between items-center" id="chat-inputs-helpers">
                      {activeSession.status !== 'completed' ? (
                        <button
                          type="button"
                          onClick={handleRequestClue}
                          disabled={isSubmitting}
                          id="get-clue-hint-btn"
                          className="text-[10px] font-black uppercase tracking-widest text-[#1a1a1a] px-3.5 py-2 border-2 border-charcoal bg-parchment hover:bg-[#1a1a1a] hover:text-white transition-colors rounded-none flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                        >
                          <HelpCircle className="w-3.5 h-3.5" /> Direct Socratic Guidance
                        </button>
                      ) : (
                        <span className="text-[10px] text-revolutionary font-black uppercase tracking-wider" id="course-completed-alert">
                          🏆 Analysis Accomplished for this Epoch!
                        </span>
                      )}

                      <span className="text-[9px] font-mono font-bold text-charcoal/50 uppercase tracking-widest">
                        Shift + Enter for new line • SQLite Logged
                      </span>
                    </div>

                  </form>
                </div>

              </div>

              {/* Right Column: Interactive Topic Dashboard (4 of 12) */}
              <div className="lg:col-span-4 space-y-6 flex flex-col h-[calc(100vh-140px)] overflow-y-auto pr-1" id="topic-sidebar-col">
                
                {/* Topic info card */}
                {activeTopicDetails && (
                  <div className="bg-white border-2 border-charcoal rounded-none p-5 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] space-y-4" id="sidebar-topic-card">
                    <div className="flex items-center justify-between" id="sidebar-topic-head">
                      <span className="text-[10px] uppercase font-black tracking-widest text-charcoal/50 font-mono">Academic Module</span>
                      <span className={`text-[10px] border px-2 py-0.5 rounded-none font-bold uppercase tracking-wider bg-parchment border-charcoal`}>
                        {activeTopicDetails.difficulty}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-serif italic font-black text-lg text-charcoal leading-tight" id="sidebar-topic-title">{activeTopicDetails.title}</h3>
                      <p className="text-[11px] text-revolutionary font-mono font-bold mt-0.5">{activeTopicDetails.era}</p>
                    </div>

                    <p className="text-xs text-charcoal/80 leading-relaxed font-sans font-medium" id="sidebar-topic-desc">
                      {activeTopicDetails.description}
                    </p>
                  </div>
                )}

                {/* Socratic Milestones checklist */}
                {activeTopicDetails && (
                  <div className="bg-white border-2 border-charcoal rounded-none p-5 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] space-y-4" id="sidebar-milestones-card">
                    <h4 className="text-[10px] font-black font-mono tracking-widest text-charcoal/50 uppercase">
                      Topic Milestones Evaluated
                    </h4>

                    <div className="space-y-3.5" id="sidebar-milestones-list">
                      {activeTopicDetails.milestones.map((milestone) => {
                        const currentMilestoneIds = activeSession.progress_milestones 
                          ? JSON.parse(activeSession.progress_milestones) 
                          : [];
                        const isUnlocked = currentMilestoneIds.includes(milestone.id);

                        return (
                          <div
                            key={milestone.id}
                            id={`sidebar-milestone-cell-${milestone.id}`}
                            className={`flex gap-3 items-start p-3 rounded-none border-2 transition-all ${
                              isUnlocked
                                ? 'bg-parchment-dark border-charcoal'
                                : 'bg-neutral-50/50 border-charcoal/20 opacity-60'
                            }`}
                          >
                            <CheckCircle className={`w-5 h-5 shrink-0 mt-0.5 ${
                              isUnlocked ? 'text-revolutionary' : 'text-charcoal/30'
                            }`} />
                            <div>
                              <h5 className={`text-xs font-black uppercase tracking-wider ${isUnlocked ? 'text-charcoal' : 'text-charcoal/40'}`}>
                                {milestone.label}
                              </h5>
                              <p className="text-[10px] text-charcoal/60 mt-0.5 leading-snug font-sans font-medium">
                                {milestone.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Sidebar Unlocked Notebook Items specific to this topic */}
                {profile && activeTopicDetails && (
                  <div className="bg-white border-2 border-charcoal rounded-none p-5 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] space-y-4 flex-1 flex flex-col" id="sidebar-scratchpad-card">
                    <h4 className="text-[10px] font-black font-mono tracking-widest text-charcoal/50 uppercase">
                      Unlocked Notebook Entries ({
                        JSON.parse(profile.unlocked_notes || '[]').filter((n: any) => n.topicId === activeSession.topic_id).length
                      })
                    </h4>

                    <div className="space-y-3 overflow-y-auto flex-1 max-h-[250px]" id="sidebar-scratchpad-list">
                      {JSON.parse(profile.unlocked_notes || '[]').filter((n: any) => n.topicId === activeSession.topic_id).length === 0 ? (
                        <p className="text-[11px] text-charcoal/50 font-mono italic py-6 text-center border border-dashed border-charcoal/20 rounded-none bg-parchment">
                          Engage deeply in discussion to unlock historical cards of events and concepts into your notebook.
                        </p>
                      ) : (
                        JSON.parse(profile.unlocked_notes || '[]')
                          .filter((n: any) => n.topicId === activeSession.topic_id)
                          .map((note: any) => (
                            <div 
                              key={note.id} 
                              id={`sidebar-sc-item-${note.id}`}
                              className="p-3 bg-parchment border border-charcoal rounded-none"
                            >
                              <div className="flex justify-between items-center gap-1 mb-1.5">
                                <span className="px-1.5 py-0.5 rounded-none uppercase font-mono text-[8.5px] font-black bg-revolutionary text-white border border-charcoal">
                                  {note.category}
                                </span>
                                <span className="text-[8px] text-charcoal/50 font-mono font-bold">Recorded</span>
                              </div>
                              <h5 className="font-serif font-black text-charcoal text-xs leading-snug">{note.title}</h5>
                              <p className="text-[10px] text-charcoal/60 mt-1 leading-snug font-sans font-semibold">{note.summary}</p>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}

              </div>

            </motion.div>
          ) : (
            
            /* =======================================================
               ORDINARY SECTIONS: Dashboard / Notebook / Badges
               ======================================================= */
            <motion.div
              key={selectedSection}
              id="dashboard-views-container"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* SECTION: DASHBOARD */}
              {selectedSection === 'dashboard' && profile && (
                <div className="space-y-8" id="dashboard-tab-view">
                  
                  {/* Greetings Banner */}
                  <div className="p-6 md:p-8 bg-parchment-dark border-2 border-charcoal text-charcoal rounded-none relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]" id="banner-greetings">
                    
                    {/* Decorative watermark */}
                    <div className="absolute right-6 -bottom-12 text-[140px] font-black text-charcoal/5 pointer-events-none select-none leading-none font-sans">
                      1896
                    </div>

                    <div className="space-y-3.5 text-center md:text-left z-10" id="banner-text-block">
                      <span className="inline-block px-3 py-1 bg-revolutionary text-white text-[9px] font-black uppercase tracking-widest">
                        ACADEMIC LEDGER
                      </span>
                      <h2 className="font-serif italic font-black text-2xl md:text-3xl tracking-tight text-revolutionary">
                        Maligayang Pagdating, Scholar {profile.name}!
                      </h2>
                      <p className="text-charcoal/80 text-xs md:text-sm max-w-xl leading-relaxed font-sans font-medium">
                        Step into a personalized, Socratic journey. Engage with historical guides, challenge myths, and record permanent cards into your scrapbook through deep critical dialogue.
                      </p>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-parchment text-charcoal rounded-none border border-charcoal/30 mt-2 text-[10px] font-mono uppercase tracking-wider font-bold" id="banner-level-desc">
                        Current academic depth: <span className="text-revolutionary font-black">{formatGradeString(profile.grade_level)}</span>
                      </div>
                    </div>

                    <div className="flex gap-4 items-center bg-parchment p-4 border-2 border-charcoal rounded-none z-10 font-mono text-center min-w-[200px]" id="banner-quickstats">
                      <div className="flex-1">
                        <span className="text-[9px] text-charcoal/60 uppercase font-black tracking-widest block">SCRAPBOOK</span>
                        <span className="text-base font-black text-revolutionary" id="banner-stat-notes-len">{JSON.parse(profile.unlocked_notes || '[]').length} CARDS</span>
                      </div>
                      <div className="w-px h-10 bg-charcoal/30" />
                      <div className="flex-1">
                        <span className="text-[9px] text-charcoal/60 uppercase font-black tracking-widest block">ACHIEVED</span>
                        <span className="text-base font-black text-charcoal" id="banner-stat-badges-len">{JSON.parse(profile.unlocked_badges || '[]').length} BADGES</span>
                      </div>
                    </div>

                  </div>

                  {/* ACTIVE STUDY PATHS (Recoverable Socratic Sessions) */}
                  {sessions.length > 0 && (
                    <div className="space-y-4" id="sessions-recent-catalog">
                      <h3 className="font-serif italic font-black text-charcoal text-xl border-l-4 border-revolutionary pl-3 leading-none flex items-center justify-between">
                        <span>Resume Active Socratic Dialogues</span>
                        <span className="text-xs font-mono font-medium text-charcoal/50 italic">Persistent Records</span>
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="sessions-recent-grid">
                        {sessions.map((sess) => {
                          const topicObj = TOPICS.find((t) => t.id === sess.topic_id);
                          const tutorObj = TUTOR_PERSONAS[sess.tutor_id];
                          const completedMilestonesCount = sess.progress_milestones ? JSON.parse(sess.progress_milestones).length : 0;
                          const totalMilestones = topicObj?.milestones.length || 3;

                          if (!topicObj) return null;

                          return (
                            <div
                              key={sess.id}
                              id={`resume-card-${sess.id}`}
                              onClick={() => handleResumeSession(sess)}
                              className="cursor-pointer bg-white border-2 border-charcoal hover:border-revolutionary rounded-none p-5 flex flex-col justify-between transition-all hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]"
                            >
                              <div id={`resume-head-${sess.id}`}>
                                <div className="flex justify-between items-center mb-3" id={`resume-meta-${sess.id}`}>
                                  <span className="text-[9px] font-mono text-charcoal/50 uppercase tracking-widest font-bold">
                                    ESTABLISHED {new Date(sess.created_at).toLocaleDateString()}
                                  </span>
                                  <div className="flex gap-2 items-center">
                                    <span className={`text-[8px] uppercase tracking-widest font-black rounded-none px-2 py-0.5 border ${
                                      sess.status === 'completed'
                                        ? 'bg-revolutionary text-white border-charcoal'
                                        : 'bg-parchment text-charcoal border-charcoal/30'
                                    }`}>
                                      {sess.status === 'completed' ? 'COMPLETED' : 'IN INQUIRY'}
                                    </span>
                                    <button
                                      onClick={(e) => handleDeleteSession(sess.id, e)}
                                      className="p-1 px-1.5 text-charcoal/40 hover:text-revolutionary bg-parchment hover:bg-parchment-dark border border-charcoal/30 rounded-none cursor-pointer transition-colors"
                                      id={`resume-delete-btn-${sess.id}`}
                                      title="Delete Session"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <h4 className="font-serif italic font-bold text-charcoal text-base leading-tight group-hover:underline" id={`resume-title-${sess.id}`}>
                                  {topicObj.title}
                                </h4>
                                <p className="text-[10px] text-charcoal/60 font-mono font-bold mt-1 uppercase tracking-wider" id={`resume-desc-${sess.id}`}>
                                  GUIDED BY: {tutorObj?.name}
                                </p>
                              </div>

                              <div className="border-t border-charcoal/10 pt-3.5 mt-4" id={`resume-foot-${sess.id}`}>
                                
                                {sess.last_message ? (
                                  <div className="mb-3" id={`resume-snippet-${sess.id}`}>
                                    <span className="text-[9px] uppercase tracking-widest font-bold font-mono text-charcoal/40 block">LAST INQUIRY</span>
                                    <p className="text-[11px] text-charcoal/80 truncate mt-0.5 font-serif italic">
                                      "{sess.last_message}"
                                    </p>
                                  </div>
                                ) : (
                                  <p className="text-[10px] text-charcoal/40 italic mb-2 font-mono">Awaiting launch reply.</p>
                                )}

                                {/* Progress indicators */}
                                <div className="space-y-1.5" id={`resume-prog-${sess.id}`}>
                                  <div className="flex justify-between items-center text-[9px] font-black font-mono tracking-wider">
                                    <span className="text-charcoal/40">MILESTONE CHECKPOINTS</span>
                                    <span className="text-revolutionary">{completedMilestonesCount}/{totalMilestones}</span>
                                  </div>
                                  <div className="w-full bg-parchment-dark h-2.5 border border-charcoal overflow-hidden rounded-none">
                                    <div 
                                      className="bg-revolutionary h-full transition-all duration-300" 
                                      style={{ width: `${(completedMilestonesCount / totalMilestones) * 100}%` }}
                                      id={`resume-bar-${sess.id}`}
                                    />
                                  </div>
                                </div>

                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* SELECT A NEW LESSON TOPIC */}
                  <div className="space-y-4" id="topics-selection-block">
                    <h3 className="font-serif italic font-black text-charcoal text-xl border-l-4 border-revolutionary pl-3 leading-none">
                      Initiate a New Socratic Examination
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="topics-grid">
                      {TOPICS.map((topic) => {
                        return (
                          <div
                            key={topic.id}
                            id={`topic-tile-${topic.id}`}
                            className="bg-white border-2 border-charcoal rounded-none hover:border-revolutionary p-5 flex flex-col justify-between transition-all hover:shadow-[4px_4px_0px_0px_rgba(26,26,26,1)]"
                          >
                            <div id={`topic-tile-head-${topic.id}`}>
                              <div className="flex justify-between items-center gap-2 mb-3.5" id={`topic-tile-meta-${topic.id}`}>
                                <span className="text-[9px] font-bold font-mono text-charcoal/40 uppercase tracking-widest">
                                  {topic.era}
                                </span>
                                <span className={`text-[9px] uppercase tracking-widest border font-black px-2 py-0.5 rounded-none ${
                                  topic.difficulty === 'Beginner' ? 'border-teal-400 bg-teal-50 text-teal-850' : 
                                  topic.difficulty === 'Intermediate' ? 'border-amber-400 bg-amber-50 text-amber-850' : 
                                  'border-revolutionary bg-rose-50 text-revolutionary'
                                }`}>
                                  {topic.difficulty}
                                </span>
                              </div>

                              <h4 className="font-serif font-bold text-charcoal text-base leading-tight tracking-tight mb-2.5" id={`topic-tile-title-${topic.id}`}>
                                {topic.title}
                              </h4>
                              
                              <p className="text-xs text-charcoal/70 leading-relaxed mb-4 line-clamp-3 font-sans font-medium" id={`topic-tile-desc-${topic.id}`}>
                                {topic.description}
                              </p>
                            </div>

                            <div className="border-t border-charcoal/15 pt-4 mt-auto flex items-center justify-between" id={`topic-tile-foot-${topic.id}`}>
                              <span className="text-[10px] font-mono font-bold text-charcoal/50">
                                POINTS: <span className="text-revolutionary font-black">+{topic.milestones.length * 80} XP</span>
                              </span>
                              
                              <button
                                onClick={() => {
                                  setSelectedTopic(topic);
                                  setChosenTutorId(topic.suggestedTutor);
                                }}
                                className="text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-revolutionary border border-charcoal text-white hover:bg-charcoal hover:text-white rounded-none transition-colors cursor-pointer"
                                id={`start-config-topic-${topic.id}`}
                              >
                                Select Topic
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

              {/* SECTION: SCRAPBOOK */}
              {selectedSection === 'scrapbook' && profile && (
                <NotebookCabinet 
                  unlockedNotes={JSON.parse(profile.unlocked_notes || '[]')} 
                  topics={TOPICS}
                />
              )}

              {/* SECTION: ACHIEVEMENTS */}
              {selectedSection === 'achievements' && profile && (
                <BadgeRack unlockedBadgeIds={JSON.parse(profile.unlocked_badges || '[]')} />
              )}

              {/* SECTION: PROFILE */}
              {selectedSection === 'profile' && profile && (
                <div className="max-w-xl mx-auto" id="profile-tab-view">
                  <StudentProfileForm 
                    currentProfile={profile} 
                    onUpdate={updateProfileFields}
                  />
                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* =======================================================
          SLIDE-OVER / DETAILED DRAWER: Configure Lesson
         ======================================================= */}
      {selectedTopic && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end" id="drawer-container">
          {/* Black backdrop overlay */}
          <div 
            className="absolute inset-0 bg-black/50 transition-opacity backdrop-blur-xs" 
            onClick={() => setSelectedTopic(null)}
            id="drawer-overlay"
          />

          <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto z-10" id="drawer-inner">
            
            {/* Header */}
            <div className="px-6 py-5 bg-neutral-900 text-white flex items-center justify-between" id="drawer-header">
              <div>
                <span className="text-[10px] font-mono uppercase font-bold text-amber-400 tracking-wider">Lesson Initiation Chamber</span>
                <h3 className="font-serif font-bold text-lg text-white mt-1 uppercase tracking-tight">{selectedTopic.title}</h3>
              </div>
              <button 
                onClick={() => setSelectedTopic(null)}
                className="p-1 px-2.5 rounded-lg text-xs text-neutral-400 hover:text-white bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 cursor-pointer"
                id="close-drawer-btn"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Inner Content */}
            <div className="p-6 space-y-6 flex-1" id="drawer-content">
              
              {/* Objective notes */}
              <div className="space-y-2" id="drawer-objectives">
                <h4 className="text-xs font-bold font-mono text-neutral-400 uppercase tracking-wider">
                  Intellectual Milestones to Conquer
                </h4>
                <div className="space-y-2.5" id="drawer-milestone-nodes">
                  {selectedTopic.milestones.map((m, idx) => (
                    <div key={m.id} className="flex gap-3 bg-neutral-50 border border-neutral-150 p-3 rounded-xl items-start">
                      <div className="w-5 h-5 rounded-full bg-neutral-900 border border-neutral-800 text-white text-[10px] font-mono flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-neutral-800 leading-tight">{m.label}</h5>
                        <p className="text-[10px] text-neutral-500 leading-relaxed mt-0.5">{m.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Select Socratic Advisor */}
              <div className="space-y-4" id="drawer-tutors">
                <h4 className="text-xs font-bold font-mono text-neutral-400 uppercase tracking-wider">
                  Elect your Socratic Historical Guide
                </h4>

                <TutorHub 
                  selectedPersona={chosenTutorId} 
                  onSelect={setChosenTutorId}
                  suggestedTutor={selectedTopic.suggestedTutor}
                />
              </div>

            </div>

            {/* Footer triggers */}
            <div className="p-6 border-t border-neutral-100 bg-neutral-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="drawer-footer">
              <div className="text-[11px] text-neutral-500 max-w-sm leading-relaxed" id="drawer-footer-disclaimer">
                By starting, you initiate an interactive, SQLite-logged dialogue. Your answers will scale based on your profile depth.
              </div>

              <button
                onClick={() => handleStartSession(selectedTopic.id, chosenTutorId)}
                disabled={isLoadingSession}
                className="bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 transition-all text-white font-bold text-xs py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm min-w-[180px]"
                id="drawer-trigger-start-btn"
              >
                {isLoadingSession ? (
                  <>
                    <HelpCircle className="w-4 h-4 animate-spin" /> Gathering scroll lines...
                  </>
                ) : (
                  <>
                    <Compass className="w-4 h-4 text-amber-400" /> Converse with {TUTOR_PERSONAS[chosenTutorId].name.split(' ')[1]}
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =======================================================
          AWARDS & REWARDS: Milestone Completion Modal (Overlay)
         ======================================================= */}
      <AnimatePresence>
        
        {/* Milestone Overlay */}
        {openedMilestone && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs" id="milestone-modal">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-neutral-900 text-white rounded-3xl p-6 max-w-md w-full border border-neutral-800 text-center shadow-2xl relative"
              id="milestone-modal-box"
            >
              <div className="w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 animate-bounce">
                <CheckCircle className="w-8 h-8 text-amber-500 fill-amber-100/10" />
              </div>

              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-400">Checkpoint Resolved !</span>
              <h4 className="font-serif font-bold text-xl mt-1.5">{openedMilestone.label}</h4>
              
              <p className="text-neutral-300 text-xs mt-3 leading-relaxed">
                You have masterfully synthesized the Socratic inquiry and resolved standard expectations about: 
                <span className="text-white block font-medium italic mt-2">"{openedMilestone.description}"</span>
              </p>

              <div className="mt-5 p-3.5 bg-neutral-800 border border-neutral-700 rounded-2xl flex justify-around text-xs font-mono" id="milestone-modal-rewards">
                <div>
                  <span className="text-neutral-400 block text-[9px] uppercase">SCORE</span>
                  <span className="text-amber-400 font-bold">+80 Academic Pts</span>
                </div>
                <div className="w-px h-6 bg-neutral-700" />
                <div>
                  <span className="text-neutral-400 block text-[9px] uppercase">CRITICAL RATING</span>
                  <span className="text-teal-400 font-bold">+5 index delta</span>
                </div>
              </div>

              <button
                onClick={() => setOpenedMilestone(null)}
                className="w-full mt-6 bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs py-3 rounded-xl border border-white cursor-pointer shadow-sm transition-all"
                id="milestone-modal-close-btn"
              >
                Onwards to further questioning
              </button>
            </motion.div>
          </div>
        )}

        {/* Notebook Unlocked Artifact Overlay */}
        {unlockedNoteReward && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs" id="note-reward-modal">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white text-neutral-900 rounded-3xl p-6 max-w-md w-full border border-neutral-200 shadow-2xl relative text-center"
              id="note-reward-modal-box"
            >
              
              <div className="w-14 h-14 rounded-full bg-teal-50 text-teal-600 border border-teal-200 flex items-center justify-center mx-auto mb-4 animate-pulse">
                <FileText className="w-6 h-6 text-teal-600" />
              </div>

              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-teal-600">Scrapbook Card Unlocked • +100 pts !</span>
              <h4 className="font-serif font-bold text-xl mt-1.5 text-neutral-900">{unlockedNoteReward.title}</h4>
              
              <div className="mt-4 p-4 text-left border border-teal-200 bg-teal-50/30 rounded-2xl space-y-2.5" id="note-reward-modal-body">
                <div>
                  <span className="text-[9px] uppercase font-bold text-teal-700 font-mono">Category: {unlockedNoteReward.category}</span>
                  <p className="text-xs text-neutral-700 mt-1 leading-relaxed font-serif">
                    {unlockedNoteReward.summary}
                  </p>
                </div>
                {unlockedNoteReward.snippet && (
                  <blockquote className="text-[10px] italic text-neutral-600 pl-3 border-l-2 border-teal-350 leading-relaxed bg-white/70 p-2 rounded">
                    "{unlockedNoteReward.snippet}"
                  </blockquote>
                )}
              </div>

              <p className="text-[11px] text-neutral-400 mt-4 leading-relaxed">
                This document has been permanently collected and recorded into your studies cabinet. Open "My Scrapbook" tab on top to browse!
              </p>

              <button
                onClick={() => setUnlockedNoteReward(null)}
                className="w-full mt-6 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs py-3 rounded-xl cursor-pointer shadow-sm transition-all"
                id="note-reward-modal-close-btn"
              >
                Insert Card & Review Notebook
              </button>
            </motion.div>
          </div>
        )}

      </AnimatePresence>

      {/* 4. FOOTER CREDITS */}
      <footer className="bg-neutral-900 text-white py-5 border-t border-neutral-850 mt-12" id="global-footer">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          
          <div className="text-xs text-neutral-400" id="footer-copyright">
            © 2026 Philippine History Socratic Tutor. Crafted for Critical Discoveries.
          </div>

          <div className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider" id="footer-engine">
            Powered by Gemini-3.5-Flash • Client-Server SQLite persistent
          </div>

        </div>
      </footer>

    </div>
  );
}
