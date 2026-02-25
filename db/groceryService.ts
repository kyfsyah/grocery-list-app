import { CATEGORY_COLORS, CATEGORY_ICONS, DEFAULT_CATEGORIES } from '@/constants/theme';
import { getDatabase } from './database';

export interface GroceryItem {
  id: number;
  name: string;
  quantity: string;
  unit: string;
  category: string;
  is_checked: number;
  note: string;
  created_at: string;
  checked_at?: string;
}

export interface Category {
  id: number;
  name: string;
  color: string;
  icon: string;
}

// ── Categories ──────────────────────────────────────────────────────────────

/**
 * Seeds the database with default categories if they don't already exist.
 * This ensures the app has categories available immediately after first launch.
 */
export async function seedCategories(): Promise<void> {
  const db = await getDatabase();
  for (const name of DEFAULT_CATEGORIES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categories (name, color, icon) VALUES (?, ?, ?)`,
      name,
      CATEGORY_COLORS[name] ?? '#B0BEC5',
      CATEGORY_ICONS[name] ?? '🛒'
    );
  }
}

export async function getCategories(): Promise<Category[]> {
  const db = await getDatabase();
  return db.getAllAsync<Category>('SELECT * FROM categories ORDER BY name');
}

// ── Grocery Items ────────────────────────────────────────────────────────────

/**
 * Retrieves all items that haven't been checked yet (`is_checked = 0`).
 * These are the active items the user still needs to buy.
 */
export async function getActiveItems(): Promise<GroceryItem[]> {
  const db = await getDatabase();
  return db.getAllAsync<GroceryItem>(
    `SELECT * FROM grocery_items WHERE is_checked = 0 ORDER BY category, name`
  );
}

/**
 * Retrieves all items that have been checked (`is_checked = 1`).
 * Ordered by check time descending (most recently checked first).
 */
export async function getCheckedItems(): Promise<GroceryItem[]> {
  const db = await getDatabase();
  return db.getAllAsync<GroceryItem>(
    `SELECT * FROM grocery_items WHERE is_checked = 1 ORDER BY checked_at DESC`
  );
}

export async function addItem(
  name: string,
  quantity: string,
  unit: string,
  category: string,
  note: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO grocery_items (name, quantity, unit, category, note) VALUES (?, ?, ?, ?, ?)`,
    name, quantity, unit, category, note
  );
}

export async function updateItem(
  id: number,
  name: string,
  quantity: string,
  unit: string,
  category: string,
  note: string
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE grocery_items SET name=?, quantity=?, unit=?, category=?, note=? WHERE id=?`,
    name, quantity, unit, category, note, id
  );
}

export async function toggleItem(id: number, checked: boolean): Promise<void> {
  const db = await getDatabase();
  const checkedAt = checked ? new Date().toISOString() : null;
  await db.runAsync(
    `UPDATE grocery_items SET is_checked=?, checked_at=? WHERE id=?`,
    checked ? 1 : 0, checkedAt, id
  );
}

export async function deleteItem(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM grocery_items WHERE id = ?', id);
}

export async function clearCheckedItems(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM grocery_items WHERE is_checked = 1');
}
