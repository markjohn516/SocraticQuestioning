export type GradeLevel = 'high_school' | 'college' | 'enthusiast';

export type TutorPersonaId = 'rizal' | 'bonifacio' | 'mabini';

export interface TutorPersona {
  id: TutorPersonaId;
  name: string;
  avatar: string;
  title: string;
  quote: string;
  styleDescription: string;
  focusTheme: string;
}

export interface TopicMilestone {
  id: string;
  label: string;
  description: string;
  unlocked: boolean;
}

export interface Topic {
  id: string;
  title: string;
  era: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  milestones: TopicMilestone[];
  suggestedTutor: TutorPersonaId;
  colorTheme: string; // e.g., 'amber', 'emerald', 'sky', etc.
}

export interface StudentProfile {
  id: number;
  name: string;
  grade_level: GradeLevel;
  streak: number;
  score: number;
  critical_index: number; // calculated rating of historical insight (0 to 100)
  unlocked_badges: string; // JSON array of unlocked BadgeIds
  unlocked_notes: string; // JSON array of UnlockedHistoricalNote objects
  created_at: string;
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  description: string;
  category: 'discussion' | 'streak' | 'topic' | 'insight';
}

export interface UnlockedHistoricalNote {
  id: string;
  title: string;
  category: 'Event' | 'Person' | 'Document' | 'Insight';
  summary: string;
  snippet: string;
  unlockedAt: string;
  topicId: string;
}

export interface SocraticSession {
  id: string;
  topic_id: string;
  tutor_id: TutorPersonaId;
  status: 'active' | 'completed';
  progress_milestones: string; // JSON string of completed milestone IDs
  created_at: string;
}

export interface ChatMessage {
  id?: number;
  session_id: string;
  sender: 'user' | 'tutor';
  content: string;
  status?: 'deep_insight' | 'understanding' | 'partial_understanding' | 'misconception' | 'struggle';
  fyi_title?: string;
  fyi_explanation?: string;
  timestamp: string;
}

export interface SocraticResponsePayload {
  tutorMessage: string;
  evaluation: {
    status: 'deep_insight' | 'understanding' | 'partial_understanding' | 'misconception' | 'struggle';
    fyiLabel: string;
    explanation: string;
    unlockedNote?: {
      title: string;
      category: 'Event' | 'Person' | 'Document' | 'Insight';
      summary: string;
      snippet: string;
    };
  };
}
