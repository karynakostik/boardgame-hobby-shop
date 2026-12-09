'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button, Descriptions, Image, Result, Spin, Tag } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { Navbar } from '@/components/Navbar';
import { useShop } from '@/context/ShopContext';
import { Product } from '@/types/shop';
import styles from './Product.module.css';

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { categories } = useShop();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/products/${params.id}`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          setNotFound(true);
          return;
        }
        setProduct((await response.json()) as Product);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [params.id]);

  const category = categories.find((c) => c.id === product?.categoryId);
  const isGame = product?.itemType === 'game';

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.container}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => router.push('/')}>
          Назад до каталогу
        </Button>

        {loading ? (
          <div className={styles.center}>
            <Spin size="large" />
          </div>
        ) : notFound || !product ? (
          <Result status="404" title="Товар не знайдено" />
        ) : (
          <div className={styles.content}>
            <Image
              src={product.image}
              alt={product.title}
              className={styles.image}
              fallback="/images/placeholder.svg"
            />
            <div className={styles.info}>
              <div className={styles.tags}>
                <Tag color={isGame ? 'orange' : 'volcano'}>
                  {isGame ? 'Настільна гра' : 'Хобі'}
                </Tag>
                <Tag color={product.inStock ? 'green' : 'default'}>
                  {product.inStock ? 'В наявності' : 'Немає'}
                </Tag>
              </div>

              <h1 className={styles.title}>{product.title}</h1>
              <div className={styles.price}>{product.price} грн</div>
              <p className={styles.desc}>{product.description}</p>

              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="Категорія">
                  {category?.name ?? 'Без категорії'}
                </Descriptions.Item>
                <Descriptions.Item label={isGame ? 'Гравці' : 'Рівень'}>
                  {product.playersOrLevel}
                </Descriptions.Item>
                <Descriptions.Item label={isGame ? 'Час партії' : 'Деталі'}>
                  {product.timeOrPieces}
                </Descriptions.Item>
                <Descriptions.Item label="Вік">{product.age}</Descriptions.Item>
              </Descriptions>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}