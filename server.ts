import "dotenv/config";
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

import * as db from './src/db.js';
import { TOPICS, TUTOR_PERSONAS } from './src/topics.js';
import { ChatMessage, SocraticResponsePayload } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware for parsing JSON
app.use(express.json());

// Initialize Gemini SDK with telemetry header
const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: geminiApiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper: Get Socratic response from Gemini
async function getSocraticFeedback(
  tutorId: string,
  topicId: string,
  studentGrade: string,
  history: ChatMessage[],
  latestResponse: string
): Promise<SocraticResponsePayload> {
  const tutor = TUTOR_PERSONAS[tutorId] || TUTOR_PERSONAS.rizal;
  const topic = TOPICS.find((t) => t.id === topicId) || TOPICS[0];

  const conversationHistoryText = history
    .map((msg) => `${msg.sender === 'user' ? 'Student' : 'Tutor'}: ${msg.content}`)
    .join('\n');

  const systemInstruction = `You are a Socratic tutor on Philippine History. 
Your persona is ${tutor.name}, who is styled as a "${tutor.title}". 
Your quote: "${tutor.quote}".
Your tone and instructions:
${tutor.styleDescription}

Your overarching goal:
Instead of directly giving historical answers or explanations, you must guide the student through structured, deep questioning to help them discover the truths themselves.

RULES of Socratic Questioning:
1. NEVER directly answer historical facts or give straightforward explanations, even if the student explicitly asks, says "I don't know", or feels stuck. Instead, offer historical clues, analogies, or break down the question into a smaller, more bite-sized inquiry.
2. Maintain your persona character in every message. Feel free to use appropriate Tagalog or Spanish expressions if fitting Rizal/Bonifacio/Mabini style.
3. Keep questions grounded in critical thinking: ask about motivations, trade-offs, moral dilemmas, unintended consequences, or systemic factors in Philippine History.
4. This student's educational level is: ${studentGrade}. Adjust your vocabulary, historical depth, and intellectual demands to match.
5. In your response, ALWAYS output valid JSON adhering to the specified schema.
6. Evaluate the student's entry on Philippine history behind the scenes:
   - "deep_insight" if they discovered an intricate, true connection or historical motivation.
   - "understanding" if they answered the core of your question correctly.
   - "partial_understanding" if they got some facts right, but have gaps or flawed assumptions.
   - "misconception" if they echoed a common myth or incorrect historical fact.
   - "struggle" if they gave up, said "I don't know", wrote gibberish, or asked you to give the answer.
7. UNLOCKED NOTE MECHANISM: Only generate the "unlockedNote" property when the student uncovers a major historical milestone or makes a significant intellectual breakthrough in their answer. When unlocking, design a beautiful "Historical Card" related to the current discussion. It must have:
   - title: Name of the concept/person/event/document.
   - category: One of 'Event', 'Person', 'Document', 'Insight'.
   - summary: 1-2 sentences high-level educational summary.
   - snippet: A key historical quote, provision, or secondary fact.
   *Limit unlocks to maximum 3 per entire topic session. Do not generate an unlocked note for simple answers or struggles!*`;

  const promptText = `Here is the current Socratic learning state:
Topic: ${topic.title} (${topic.era})
Topic Description: ${topic.description}
Milestones for this topic:
${topic.milestones.map((m) => `- ${m.label}: ${m.description}`).join('\n')}

Prior Conversation History:
${conversationHistoryText || '[No prior conversation. This is your opening Socratic message. Introduce yourself in character and pose your first big-picture question to kick off the topic.]'}

Student's Latest Input:
"${latestResponse}"

Now, formulate your Socratic feedback. Ensure your response strictly follows the JSON schema. Be encouraging, intellectually stimulating, and in character. Do not give the direct historical answers!`;

  try {
    const rawResponse = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.8,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['tutorMessage', 'evaluation'],
          properties: {
            tutorMessage: {
              type: Type.STRING,
              description: 'The Socratic follow-up written in character. Friendly but challenging. Incorporates historical clues. Proposes exactly ONE focused, strategic question at the end.'
            },
            evaluation: {
              type: Type.OBJECT,
              required: ['status', 'fyiLabel', 'explanation'],
              properties: {
                status: {
                  type: Type.STRING,
                  enum: ['deep_insight', 'understanding', 'partial_understanding', 'misconception', 'struggle'],
                  description: "Insight assessment of the student's latest response."
                },
                fyiLabel: {
                  type: Type.STRING,
                  description: "A short 1-3 word topic summary (e.g., 'Pre-colonial Classes', 'Humabon Sovereignty')."
                },
                explanation: {
                  type: Type.STRING,
                  description: 'Brief, objective internal analysis explaining why you chose this evaluation category.'
                },
                unlockedNote: {
                  type: Type.OBJECT,
                  required: ['title', 'category', 'summary', 'snippet'],
                  properties: {
                    title: { type: Type.STRING, description: 'The absolute name of the historical entity or discovery' },
                    category: { type: Type.STRING, enum: ['Event', 'Person', 'Document', 'Insight'] },
                    summary: { type: Type.STRING, description: '1-2 sentence core educational summary' },
                    snippet: { type: Type.STRING, description: 'An authentic quote, policy piece, or primary clue' }
                  },
                  description: 'Generate ONLY when the user solves a major milestone or shows active historical discovery. Otherwise, leave it out.'
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(rawResponse.text || '{}') as SocraticResponsePayload;
    return parsed;
  } catch (error) {
    console.error(promptText + "\n"); // Log the full prompt for debugging
    console.error('Gemini Socratic Generation Error:', error);
    // Graceful fallback schema
    return {
      tutorMessage: `Forgive me, my young scholar, for my thoughts drifted like sails in the archipelago. Could we examine this issue once more? Tell me, what do you think guided their motivations in that historic pivot?`,
      evaluation: {
        status: 'struggle',
        fyiLabel: 'Socratic Re-evaluation',
        explanation: 'Encountered a processing interruption in generating feedback. Retrying.'
      }
    };
  }
}

// ==========================================
// API ROUTES
// ==========================================

// Get profile
app.get('/api/profile', async (req, res) => {
  try {
    const profile = await db.getProfile();
    res.json(profile);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update profile name / level / list
app.post('/api/profile', async (req, res) => {
  try {
    const updated = await db.updateProfile(req.body);
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get topics
app.get('/api/topics', (req, res) => {
  res.json(TOPICS);
});

// List tutor personas
app.get('/api/personas', (req, res) => {
  res.json(Object.values(TUTOR_PERSONAS));
});

// List historical sessions with metadata
app.get('/api/sessions', async (req, res) => {
  try {
    const sessions = await db.getSessionsWithMetadata();
    res.json(sessions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create session
app.post('/api/sessions', async (req, res) => {
  const { id, topicId, tutorId } = req.body;
  if (!id || !topicId || !tutorId) {
    return res.status(400).json({ error: 'Missing session parameters id, topicId, tutorId.' });
  }

  try {
    const session = await db.createSession(id, topicId, tutorId);
    
    // Trigger opening Socratic message from Gemini in character!
    const profile = await db.getProfile();
    const feedback = await getSocraticFeedback(tutorId, topicId, profile.grade_level, [], 'Please introduce yourself and start.');
    
    const openingMsg: ChatMessage = {
      session_id: id,
      sender: 'tutor',
      content: feedback.tutorMessage,
      status: 'understanding',
      fyi_title: 'Socratic Welcome',
      fyi_explanation: feedback.evaluation.explanation,
      timestamp: new Date().toISOString()
    };

    const savedMsg = await db.saveMessage(openingMsg);
    res.json({ session, openingMessage: savedMsg });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete session
app.delete('/api/sessions/:id', async (req, res) => {
  try {
    const success = await db.deleteSession(req.params.id);
    res.json({ success });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get message history for one session
app.get('/api/sessions/:id/messages', async (req, res) => {
  try {
    const messages = await db.getSessionMessages(req.params.id);
    res.json(messages);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Send a new student answer and evaluate in character
app.post('/api/sessions/:id/messages', async (req, res) => {
  const { content } = req.body;
  const sessionId = req.params.id;

  if (!content) {
    return res.status(400).json({ error: 'Missing content in request body.' });
  }

  try {
    const session = await db.getSessionById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const profile = await db.getProfile();
    const existingMessages = await db.getSessionMessages(sessionId);

    // 1. Save student answer message
    const userMsg: ChatMessage = {
      session_id: sessionId,
      sender: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    const savedUserMsg = await db.saveMessage(userMsg);

    // Include the student's message in history for Gemini's context
    const fullHistory = [...existingMessages, userMsg];

    // 2. Call Gemini for Socratic tutor reaction & evaluation
    const feedback = await getSocraticFeedback(
      session.tutor_id,
      session.topic_id,
      profile.grade_level,
      existingMessages,
      content
    );

    // 3. Save tutor-character reply
    const tutorMsg: ChatMessage = {
      session_id: sessionId,
      sender: 'tutor',
      content: feedback.tutorMessage,
      status: feedback.evaluation.status,
      fyi_title: feedback.evaluation.fyiLabel,
      fyi_explanation: feedback.evaluation.explanation,
      timestamp: new Date().toISOString()
    };
    const savedTutorMsg = await db.saveMessage(tutorMsg);

    // 4. Score logic & Unlocked Notes
    let scoreDelta = 0;
    let criticalDelta = 0;

    switch (feedback.evaluation.status) {
      case 'deep_insight':
        scoreDelta = 50;
        criticalDelta = 5;
        break;
      case 'understanding':
        scoreDelta = 30;
        criticalDelta = 3;
        break;
      case 'partial_understanding':
        scoreDelta = 15;
        criticalDelta = 1;
        break;
      case 'misconception':
        scoreDelta = 10; // Encouragement
        criticalDelta = -1;
        break;
      case 'struggle':
        scoreDelta = 5;
        break;
    }

    let newlyUnlockedNote = null;
    let unlockedNotesArray = JSON.parse(profile.unlocked_notes || '[]');

    if (feedback.evaluation.unlockedNote) {
      const noteTitle = feedback.evaluation.unlockedNote.title;
      // Prevent duplicates
      const exists = unlockedNotesArray.some((n: any) => n.title.toLowerCase() === noteTitle.toLowerCase());
      if (!exists) {
        newlyUnlockedNote = {
          id: `note_${Date.now()}`,
          title: feedback.evaluation.unlockedNote.title,
          category: feedback.evaluation.unlockedNote.category,
          summary: feedback.evaluation.unlockedNote.summary,
          snippet: feedback.evaluation.unlockedNote.snippet,
          unlockedAt: new Date().toISOString(),
          topicId: session.topic_id
        };
        unlockedNotesArray.push(newlyUnlockedNote);
        scoreDelta += 100; // Large reward for unlocking notebook cards!
      }
    }

    // 5. Milestones Tracking
    let currentMilestones = JSON.parse(session.progress_milestones || '[]');
    let topicObj = TOPICS.find(t => t.id === session.topic_id);
    let milestoneUnlocked = null;

    if (topicObj && feedback.evaluation.status !== 'struggle' && feedback.evaluation.status !== 'misconception') {
      // Find the next uncompleted milestone in topic
      const nextMilestone = topicObj.milestones.find(m => !currentMilestones.includes(m.id));
      if (nextMilestone) {
        // Unlock this milestone!
        currentMilestones.push(nextMilestone.id);
        await db.updateSessionMilestones(sessionId, currentMilestones);
        milestoneUnlocked = nextMilestone;
        scoreDelta += 80; // Milestone bonus!

        // If all milestones completed, mark session as completed
        if (currentMilestones.length === topicObj.milestones.length) {
          await db.updateSessionStatus(sessionId, 'completed');
        }
      }
    }

    // 6. Badges checking
    let badgesArray = JSON.parse(profile.unlocked_badges || '[]');
    let newlyUnlockedBadges: string[] = [];

    // Milestone completion badge
    if (currentMilestones.length === 1 && !badgesArray.includes('first_step')) {
      badgesArray.push('first_step');
      newlyUnlockedBadges.push('first_step');
    }

    // Elite thinker badge (for deep insights)
    if (feedback.evaluation.status === 'deep_insight' && !badgesArray.includes('deep_thinker')) {
      badgesArray.push('deep_thinker');
      newlyUnlockedBadges.push('deep_thinker');
    }

    // Notebook Badger (5 unlocked cards)
    if (unlockedNotesArray.length >= 3 && !badgesArray.includes('scribe')) {
      badgesArray.push('scribe');
      newlyUnlockedBadges.push('scribe');
    }

    // Update profile
    const newStreak = profile.streak === 0 ? 1 : profile.streak; // Basic streak tracking
    const newCriticalIndex = Math.max(10, Math.min(100, profile.critical_index + criticalDelta));

    await db.updateProfile({
      score: profile.score + scoreDelta,
      streak: newStreak,
      critical_index: newCriticalIndex,
      unlocked_notes: JSON.stringify(unlockedNotesArray),
      unlocked_badges: JSON.stringify(badgesArray)
    });

    const updatedProfile = await db.getProfile();

    res.json({
      userMessage: savedUserMsg,
      tutorMessage: savedTutorMsg,
      evaluation: {
        status: feedback.evaluation.status,
        fyiLabel: feedback.evaluation.fyiLabel,
        explanation: feedback.evaluation.explanation,
        scoreGained: scoreDelta,
        milestoneUnlocked,
        newlyUnlockedNote,
        newlyUnlockedBadges
      },
      profile: updatedProfile,
      sessionStatus: currentMilestones.length === (topicObj?.milestones.length ?? 0) ? 'completed' : 'active'
    });

  } catch (error: any) {
    console.error('API Error in Socratic evaluation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Complete setup with Vite DevServer Middleware
async function startServer() {
  await db.getDb(); // Pre-initialize DB connection

  if (process.env.NODE_ENV !== "production") {
    // Development mode mounting Vite
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode serving bundled static react files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Philippine History Socratic Tutor backend running on port ${PORT}`);
  });
}

startServer();
