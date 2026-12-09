import {
  Category,
  CreateCategoryDto,
  CreateProductDto,
  Product,
  ProductFilters,
  UpdateCategoryDto,
  UpdateProductDto,
} from './shop';

export type ModalMode = 'create' | 'edit';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export interface ShopContextValue {
  products: Product[];
  categories: Category[];
  filters: ProductFilters;
  loading: boolean;
  error: string | null;
  setFilters: (nextFilters: Partial<ProductFilters>) => void;
  resetFilters: () => void;
  fetchProducts: (customFilters?: ProductFilters) => Promise<void>;
  fetchCategories: () => Promise<void>;
  addProduct: (data: CreateProductDto) => Promise<Product | null>;
  updateProduct: (id: string, data: UpdateProductDto) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<boolean>;
  addCategory: (data: CreateCategoryDto) => Promise<Category | null>;
  updateCategory: (id: string, data: UpdateCategoryDto) => Promise<Category | null>;
  deleteCategory: (id: string) => Promise<ActionResult>;
}

export interface ProductModalProps {
  open: boolean;
  mode: ModalMode;
  initialProduct: Product | null;
  categories: Category[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateProductDto, editingId?: string) => Promise<void>;
}

export interface CategoryModalProps {
  open: boolean;
  mode: ModalMode;
  initialCategory: Category | null;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateCategoryDto, editingId?: string) => Promise<void>;
}