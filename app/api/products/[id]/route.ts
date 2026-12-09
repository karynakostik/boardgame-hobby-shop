import { NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/db';
import { UpdateProductDto } from '@/types/shop';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const product = db.products.find((item) => item.id === id);

    if (!product) {
      return NextResponse.json({ error: 'Товар не знайдено' }, { status: 404 });
    }

    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    console.error('GET /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Не вдалося отримати товар' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateProductDto;

    const db = await readDatabase();
    const index = db.products.findIndex((item) => item.id === id);

    if (index === -1) {
      return NextResponse.json({ error: 'Товар не знайдено' }, { status: 404 });
    }

    db.products[index] = {
      ...db.products[index],
      ...body,
      title: body.title !== undefined ? body.title.trim() : db.products[index].title,
      price: body.price !== undefined ? Number(body.price) : db.products[index].price,
      inStock:
        body.inStock !== undefined ? Boolean(body.inStock) : db.products[index].inStock,
      description:
        body.description !== undefined
          ? body.description.trim()
          : db.products[index].description,
    };

    await writeDatabase(db);
    return NextResponse.json(db.products[index], { status: 200 });
  } catch (error) {
    console.error('PUT /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Не вдалося оновити товар' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await readDatabase();
    const exists = db.products.some((item) => item.id === id);

    if (!exists) {
      return NextResponse.json({ error: 'Товар не знайдено' }, { status: 404 });
    }

    db.products = db.products.filter((item) => item.id !== id);
    await writeDatabase(db);

    return NextResponse.json({ message: 'Товар видалено', id }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/products/[id] error:', error);
    return NextResponse.json(
      { error: 'Не вдалося видалити товар' },
      { status: 500 }
    );
  }
}