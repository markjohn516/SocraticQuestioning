import { open, Database } from 'sqlite';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { StudentProfile, SocraticSession, ChatMessage, TutorPersonaId } from './types.js';

// Resolve directory for native ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(process.cwd(), 'history_tutor.db');

let dbInstance: Database | null = null;


export async function getDb(): Promise<Database> {
  if (dbInstance) return dbInstance;

  dbInstance = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await initDb(dbInstance);
  return dbInstance;
}

async function initDb(db: Database) {
  // Create Profile table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      name TEXT NOT NULL,
      grade_level TEXT NOT NULL,
      streak INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      critical_index INTEGER NOT NULL DEFAULT 50,
      unlocked_badges TEXT NOT NULL DEFAULT '[]',
      unlocked_notes TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    )
  `);

  // Create Sessions table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      topic_id TEXT NOT NULL,
      tutor_id TEXT NOT NULL,
      status TEXT NOT NULL,
      progress_milestones TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    )
  `);

  // Create Messages table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      sender TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT,
      fyi_title TEXT,
      fyi_explanation TEXT,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    )
  `);

  // Check if default profile exists, insert if empty
  const profileCount = await db.get(`SELECT COUNT(*) as count FROM profile`);
  if (profileCount.count === 0) {
    const defaultProfile: StudentProfile = {
      id: 1,
      name: 'Isagani',
      grade_level: 'enthusiast',
      streak: 0,
      score: 100,
      critical_index: 50,
      unlocked_badges: JSON.stringify(['welcome']),
      unlocked_notes: JSON.stringify([]),
      created_at: new Date().toISOString()
    };

    await db.run(
      `INSERT INTO profile (id, name, grade_level, streak, score, critical_index, unlocked_badges, unlocked_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        defaultProfile.id,
        defaultProfile.name,
        defaultProfile.grade_level,
        defaultProfile.streak,
        defaultProfile.score,
        defaultProfile.critical_index,
        defaultProfile.unlocked_badges,
        defaultProfile.unlocked_notes,
        defaultProfile.created_at
      ]
    );
  }
}

// PROFILE OPERATIONS
export async function getProfile(): Promise<StudentProfile> {
  const db = await getDb();
  const profile = await db.get(`SELECT * FROM profile WHERE id = 1`);
  return profile as StudentProfile;
}

export async function updateProfile(fields: Partial<StudentProfile>): Promise<StudentProfile> {
  const db = await getDb();
  const current = await getProfile();

  const merged = { ...current, ...fields };
  
  await db.run(
    `UPDATE profile SET 
      name = ?, 
      grade_level = ?, 
      streak = ?, 
      score = ?, 
      critical_index = ?, 
      unlocked_badges = ?, 
      unlocked_notes = ?
     WHERE id = 1`,
    [
      merged.name,
      merged.grade_level,
      merged.streak,
      merged.score,
      merged.critical_index,
      merged.unlocked_badges,
      merged.unlocked_notes
    ]
  );

  return merged as StudentProfile;
}

// SESSION OPERATIONS
export async function createSession(id: string, topicId: string, tutorId: TutorPersonaId): Promise<SocraticSession> {
  const db = await getDb();
  const session: SocraticSession = {
    id,
    topic_id: topicId,
    tutor_id: tutorId,
    status: 'active',
    progress_milestones: JSON.stringify([]),
    created_at: new Date().toISOString()
  };

  await db.run(
    `INSERT INTO sessions (id, topic_id, tutor_id, status, progress_milestones, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      session.id,
      session.topic_id,
      session.tutor_id,
      session.status,
      session.progress_milestones,
      session.created_at
    ]
  );

  return session;
}

export async function getSessionsWithMetadata(): Promise<any[]> {
  const db = await getDb();
  
  // Left join to get some message counts and the last message content/timestamp
  const rows = await db.all(`
    SELECT s.*, 
      (SELECT COUNT(*) FROM messages m WHERE m.session_id = s.id) as message_count,
      (SELECT m.content FROM messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) as last_message,
      (SELECT m.timestamp FROM messages m WHERE m.session_id = s.id ORDER BY m.id DESC LIMIT 1) as last_message_time
    FROM sessions s
    ORDER BY s.created_at DESC
  `);

  return rows;
}

export async function getSessionById(id: string): Promise<SocraticSession | null> {
  const db = await getDb();
  const row = await db.get(`SELECT * FROM sessions WHERE id = ?`, [id]);
  return row ? (row as SocraticSession) : null;
}

export async function deleteSession(id: string): Promise<boolean> {
  const db = await getDb();
  await db.run(`DELETE FROM messages WHERE session_id = ?`, [id]);
  const res = await db.run(`DELETE FROM sessions WHERE id = ?`, [id]);
  return (res.changes ?? 0) > 0;
}

export async function updateSessionStatus(id: string, status: 'active' | 'completed'): Promise<void> {
  const db = await getDb();
  await db.run(`UPDATE sessions SET status = ? WHERE id = ?`, [status, id]);
}

export async function updateSessionMilestones(id: string, milestones: string[]): Promise<void> {
  const db = await getDb();
  await db.run(`UPDATE sessions SET progress_milestones = ? WHERE id = ?`, [JSON.stringify(milestones), id]);
}

// MESSAGE OPERATIONS
export async function getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
  const db = await getDb();
  const rows = await db.all(
    `SELECT * FROM messages WHERE session_id = ? ORDER BY id ASC`,
    [sessionId]
  );
  return rows as ChatMessage[];
}

export async function saveMessage(msg: ChatMessage): Promise<ChatMessage> {
  const db = await getDb();
  const res = await db.run(
    `INSERT INTO messages (session_id, sender, content, status, fyi_title, fyi_explanation, timestamp)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      msg.session_id,
      msg.sender,
      msg.content,
      msg.status || null,
      msg.fyi_title || null,
      msg.fyi_explanation || null,
      msg.timestamp
    ]
  );

  return {
    ...msg,
    id: res.lastID
  };
}
