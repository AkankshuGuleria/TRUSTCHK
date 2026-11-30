import mongoose from "mongoose";
import { dbName, isDbConfigured } from "@/lib/env";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

declare global {
  // eslint-disable-next-line no-var
  var __mongooseCache: Cache | undefined;
}

const cache: Cache = globalThis.__mongooseCache ?? { conn: null, promise: null };
globalThis.__mongooseCache = cache;

// User input is always coerced to strings and validated with zod before it
// reaches a query, so operator injection ({ $gt: "" }) is not possible.
mongoose.set("strictQuery", true);

export class DatabaseUnavailableError extends Error {
  constructor() {
    super("Database is not configured");
    this.name = "DatabaseUnavailableError";
  }
}

/**
 * Connect lazily. Never throws at import time, so the app builds and renders
 * in sample mode without a database.
 */
export async function connectDB(): Promise<typeof mongoose> {
  if (!isDbConfigured()) throw new DatabaseUnavailableError();
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose.connect(process.env.MONGODB_URI as string, {
      dbName: dbName(),
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 6000,
      socketTimeoutMS: 45000,
      autoIndex: process.env.NODE_ENV !== "production",
    });
  }
  try {
    cache.conn = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.conn;
}

export function isValidObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}
