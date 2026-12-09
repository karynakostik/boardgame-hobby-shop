import { NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/db';
import { UpdateCategoryDto } from '@/types/shop';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateCategoryDto;

    const db = await readDatabase();
    const index = db.categories.findIndex((item) => item.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Категорію не знайдено' }, { status: 404 });
    }

    const current = db.categories[index];
    if (body.type !== undefined && body.type !== current.type) {
      const hasProducts = db.products.some((p) => p.categoryId === id);
      if (hasProducts) {
        return NextResponse.json(
          { error: 'Не можна змінити тип категорії, в якій є товари' },
          { status: 409 }
        );
      }
    }

    db.categories[index] = {
      ...db.categories[index],
      ...body,
      name: body.name !== undefined ? body.name.trim() : db.categories[index].name,
      description:
        body.description !== undefined
          ? body.description.trim()
          : db.categories[index].description,
    };

    await writeDatabase(db);
    return NextResponse.json(db.categories[index], { status: 200 });
  } catch (error) {
    console.error('PUT /api/categories/[id] error:', error);
    return NextResponse.json(
      { error: 'Не вдалося оновити категорію' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const exists = db.categories.some((item) => item.id === id);

    if (!exists) {
      return NextResponse.json({ error: 'Категорію не знайдено' }, { status: 404 });
    }

    const linkedCount = db.products.filter((p) => p.categoryId === id).length;
    if (linkedCount > 0) {
      return NextResponse.json(
        { error: `Неможливо видалити: до категорії прив’язано товарів: ${linkedCount}` },
        { status: 409 }
      );
    }

    db.categories = db.categories.filter((item) => item.id !== id);
    await writeDatabase(db);

    return NextResponse.json({ message: 'Категорію видалено', id }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/categories/[id] error:', error);
    return NextResponse.json(
      { error: 'Не вдалося видалити категорію' },
      { status: 500 }
    );
  }
}