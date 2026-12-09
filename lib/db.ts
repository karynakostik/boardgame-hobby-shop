import fs from 'fs/promises';
import path from 'path';
import { ShopDatabase } from '@/types/shop';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

export async function readDatabase(): Promise<ShopDatabase> {
  const rawData = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(rawData) as ShopDatabase;
}

export async function writeDatabase(data: ShopDatabase): Promise<void> {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}