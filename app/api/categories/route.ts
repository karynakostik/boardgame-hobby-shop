import { NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/db';
import { Category, CreateCategoryDto } from '@/types/shop';

export async function GET() {
  try {
    const db = await readDatabase();
    return NextResponse.json(db.categories, { status: 200 });
  } catch (error) {
    console.error('GET /api/categories error:', error);
    return NextResponse.json(
      { error: 'Не вдалося завантажити категорії' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateCategoryDto;

    if (!body.name?.trim() || !body.type) {
      return NextResponse.json(
        { error: 'Назва та тип категорії є обов’язковими' },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name: body.name.trim(),
      type: body.type,
      description: body.description?.trim() ?? '',
    };

    db.categories.push(newCategory);
    await writeDatabase(db);

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error('POST /api/categories error:', error);
    return NextResponse.json(
      { error: 'Не вдалося створити категорію' },
      { status: 500 }
    );
  }
}