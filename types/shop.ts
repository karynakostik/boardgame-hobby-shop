export type ItemType = 'game' | 'hobby';

export interface Category {
  id: string;
  name: string;
  type: ItemType;
  description: string;
}

export interface Product {
  id: string;
  title: string;
  categoryId: string;
  itemType: ItemType;
  price: number;
  playersOrLevel: string;
  timeOrPieces: string;
  age: string;
  inStock: boolean;
  image: string;
  description: string;
}

export interface ShopDatabase {
  categories: Category[];
  products: Product[];
}

export interface ProductFilters {
  search: string;
  categoryId: string;
  itemType: 'all' | ItemType;
  onlyInStock: boolean;
}

export interface IdRouteParams {
  params: Promise<{ id: string }>;
}

export type CreateCategoryDto = Omit<Category, 'id'>;
export type UpdateCategoryDto = Partial<CreateCategoryDto>;

export type CreateProductDto = Omit<Product, 'id'>;
export type UpdateProductDto = Partial<CreateProductDto>;