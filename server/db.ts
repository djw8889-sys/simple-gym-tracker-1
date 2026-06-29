import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { InsertUser, users, workoutRecords, InsertWorkoutRecord, workoutPlans, InsertWorkoutPlan } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      _db = drizzle(sql);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");

  const db = getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    values[field] = value ?? null;
    updateSet[field] = value ?? null;
  }

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onConflictDoUpdate({
    target: users.openId,
    set: updateSet,
  });
}

export async function getUserByOpenId(openId: string) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserWorkoutRecords(userId: number) {
  const db = getDb();
  if (!db) return [];
  return db.select().from(workoutRecords)
    .where(eq(workoutRecords.userId, userId))
    .orderBy(desc(workoutRecords.createdAt));
}

export async function createWorkoutRecord(data: InsertWorkoutRecord) {
  const db = getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(workoutRecords).values(data);
  return true;
}

export async function deleteWorkoutRecord(id: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(workoutRecords).where(eq(workoutRecords.id, id));
}

export async function getUserWorkoutPlans(userId: number) {
  const db = getDb();
  if (!db) return [];
  return db.select().from(workoutPlans)
    .where(eq(workoutPlans.userId, userId))
    .orderBy(desc(workoutPlans.createdAt));
}

export async function createWorkoutPlan(data: InsertWorkoutPlan) {
  const db = getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(workoutPlans).values(data);
  return true;
}

export async function deleteWorkoutPlan(id: number) {
  const db = getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(workoutPlans).where(eq(workoutPlans.id, id));
}

export async function getWorkoutPlan(id: number) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(workoutPlans).where(eq(workoutPlans.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
