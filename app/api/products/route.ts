import { NextResponse } from 'next/server';
import { readDatabase, writeDatabase } from '@/lib/db';
import { CreateProductDto, Product } from '@/types/shop';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') ?? '').trim().toLowerCase();
    const categoryId = searchParams.get('categoryId') ?? 'all';
    const itemType = searchParams.get('itemType') ?? 'all';
    const onlyInStock = searchParams.get('onlyInStock') === 'true';

    const db = await readDatabase();
    let filtered = [...db.products];

    if (categoryId && categoryId !== 'all') {
      filtered = filtered.filter((p) => p.categoryId === categoryId);
    }

    if (itemType === 'game' || itemType === 'hobby') {
      filtered = filtered.filter((p) => p.itemType === itemType);
    }

    if (onlyInStock) {
      filtered = filtered.filter((p) => p.inStock);
    }

    if (search) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.playersOrLevel.toLowerCase().includes(search)
      );
    }

    return NextResponse.json(filtered, { status: 200 });
  } catch (error) {
    console.error('GET /api/products error:', error);
    return NextResponse.json(
      { error: 'Не вдалося завантажити товари' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateProductDto;

    if (!body.title?.trim() || !body.categoryId || !body.itemType) {
      return NextResponse.json(
        { error: 'Назва, категорія та тип товару є обов’язковими' },
        { status: 400 }
      );
    }

    const db = await readDatabase();
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      title: body.title.trim(),
      categoryId: body.categoryId,
      itemType: body.itemType,
      price: Number(body.price) || 0,
      playersOrLevel: body.playersOrLevel?.trim() || 'Не вказано',
      timeOrPieces: body.timeOrPieces?.trim() || 'Не вказано',
      age: body.age?.trim() || '12+',
      inStock: Boolean(body.inStock),
      image:
        body.image?.trim() ||
        '/images/placeholder.svg',
      description: body.description?.trim() || '',
    };

    db.products.push(newProduct);
    await writeDatabase(db);

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error('POST /api/products error:', error);
    return NextResponse.json(
      { error: 'Не вдалося створити товар' },
      { status: 500 }
    );
  }
}