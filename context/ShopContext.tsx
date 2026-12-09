'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Category,
  CreateCategoryDto,
  CreateProductDto,
  Product,
  ProductFilters,
  UpdateCategoryDto,
  UpdateProductDto,
} from '@/types/shop';
import { ActionResult, ShopContextValue } from '@/types/context';

const DEFAULT_FILTERS: ProductFilters = {
  search: '',
  categoryId: 'all',
  itemType: 'all',
  onlyInStock: false,
};

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFiltersState] = useState<ProductFilters>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const filtersRef = useRef<ProductFilters>(DEFAULT_FILTERS);
  const requestIdRef = useRef(0);

  useEffect(() => {
    filtersRef.current = filters;
  }, [filters]);

  const fetchCategories = useCallback(async () => {
    setError(null);
    try {
      const response = await fetch('/api/categories', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Помилка завантаження категорій');
      }
      const data = (await response.json()) as Category[];
      setCategories(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Невідома помилка завантаження категорій'
      );
    }
  }, []);

  const fetchProducts = useCallback(async (customFilters?: ProductFilters) => {
    const activeFilters = customFilters ?? filtersRef.current;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        search: activeFilters.search,
        categoryId: activeFilters.categoryId,
        itemType: activeFilters.itemType,
        onlyInStock: String(activeFilters.onlyInStock),
      });
      const response = await fetch(`/api/products?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Помилка завантаження товарів');
      }
      const data = (await response.json()) as Product[];
      if (requestId === requestIdRef.current) setProducts(data);
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(
          err instanceof Error ? err.message : 'Невідома помилка завантаження товарів'
        );
      }
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  const setFilters = useCallback((nextFilters: Partial<ProductFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...nextFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  const addProduct = useCallback(
    async (data: CreateProductDto): Promise<Product | null> => {
      setError(null);
      try {
        const response = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error('Не вдалося додати товар');
        }
        const created = (await response.json()) as Product;
        await fetchProducts();
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Помилка додавання товару');
        return null;
      }
    },
    [fetchProducts]
  );

  const updateProduct = useCallback(
    async (id: string, data: UpdateProductDto): Promise<Product | null> => {
      setError(null);
      try {
        const response = await fetch(`/api/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error('Не вдалося оновити товар');
        }
        const updated = (await response.json()) as Product;
        await fetchProducts();
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Помилка оновлення товару');
        return null;
      }
    },
    [fetchProducts]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<boolean> => {
      setError(null);
      try {
        const response = await fetch(`/api/products/${id}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          throw new Error('Не вдалося видалити товар');
        }
        await fetchProducts();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Помилка видалення товару');
        return false;
      }
    },
    [fetchProducts]
  );

  const addCategory = useCallback(
    async (data: CreateCategoryDto): Promise<Category | null> => {
      setError(null);
      try {
        const response = await fetch('/api/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error('Не вдалося створити категорію');
        }
        const created = (await response.json()) as Category;
        await fetchCategories();
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Помилка створення категорії');
        return null;
      }
    },
    [fetchCategories]
  );

  const updateCategory = useCallback(
    async (id: string, data: UpdateCategoryDto): Promise<Category | null> => {
      setError(null);
      try {
        const response = await fetch(`/api/categories/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error('Не вдалося оновити категорію');
        }
        const updated = (await response.json()) as Category;
        await fetchCategories();
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Помилка оновлення категорії');
        return null;
      }
    },
    [fetchCategories]
  );

   const deleteCategory = useCallback(
    async (id: string): Promise<ActionResult> => {
      try {
        const response = await fetch(`/api/categories/${id}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;
          return {
            ok: false,
            error: body?.error ?? 'Не вдалося видалити категорію',
          };
        }
        await fetchCategories();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Помилка мережі' };
      }
    },
    [fetchCategories]
  );

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProducts(filters);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters, fetchProducts]);

  return (
    <ShopContext.Provider
      value={{
        products,
        categories,
        filters,
        loading,
        error,
        setFilters,
        resetFilters,
        fetchProducts,
        fetchCategories,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop має викликатися всередині ShopProvider');
  }
  return ctx;
}