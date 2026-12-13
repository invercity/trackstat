import { Injectable } from '@nestjs/common';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

@Injectable()
export class AppCacheService {
  private readonly store = new Map<string, CacheEntry<any>>();

  /**
   * Retrieves a value from cache by key.
   * Returns undefined if missing or expired.
   */
  get<T>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  /**
   * Stores a value in cache with the given TTL (default: 10 minutes).
   */
  set<T>(key: string, value: T, ttlMs: number = 10 * 60 * 1000): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  /**
   * Returns a cached value or invokes factory, caches the result, and returns it.
   */
  async getOrSet<T>(key: string, factory: () => Promise<T>, ttlMs?: number): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== undefined) {
      return cached;
    }
    const fresh = await factory();
    this.set(key, fresh, ttlMs);
    return fresh;
  }

  /**
   * Deletes a cached entry by key.
   */
  delete(key: string): boolean {
    return this.store.delete(key);
  }

  /**
   * Deletes all keys matching the given prefix (e.g. 'rankings:', 'season:').
   */
  deletePrefix(prefix: string): number {
    let deletedCount = 0;
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.delete(key);
        deletedCount++;
      }
    }
    return deletedCount;
  }

  /**
   * Clears all cache entries.
   */
  clear(): void {
    this.store.clear();
  }

  /**
   * Returns the count of active (non-expired) cache entries.
   */
  size(): number {
    const now = Date.now();
    let count = 0;
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
      } else {
        count++;
      }
    }
    return count;
  }
}
