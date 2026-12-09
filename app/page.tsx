'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Image,
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Spin,
  Switch,
  Tag,
  message,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Navbar } from '@/components/Navbar';
import { ProductModal } from '@/components/ProductModal';
import { useShop } from '@/context/ShopContext';
import { CreateProductDto, ItemType, Product } from '@/types/shop';
import { ModalMode } from '@/types/context';
import { useRouter } from 'next/navigation';
import styles from './Home.module.css';

export default function HomePage() {
  const router = useRouter();
  const {
    products,
    categories,
    filters,
    loading,
    error,
    setFilters,
    resetFilters,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useShop();

  const [messageApi, contextHolder] = message.useMessage();
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [sortOrder, setSortOrder] = useState<'none' | 'asc' | 'desc'>('none');

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const cat of categories) {
      map[cat.id] = cat.name;
    }
    return map;
  }, [categories]);

  const sortedProducts = useMemo(() => {
    if (sortOrder === 'none') return products;
    return [...products].sort((a, b) =>
      sortOrder === 'asc' ? a.price - b.price : b.price - a.price
    );
  }, [products, sortOrder]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setModalMode('edit');
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!submitting) {
      setModalOpen(false);
      setEditingProduct(null);
    }
  };

  const handleModalSubmit = async (
    values: CreateProductDto,
    editingId?: string
  ) => {
    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        const created = await addProduct(values);
        if (created) {
          void messageApi.success(`Товар «${created.title}» додано`);
          setModalOpen(false);
        } else {
          void messageApi.error('Не вдалося додати товар');
        }
      } else if (editingId) {
        const updated = await updateProduct(editingId, values);
        if (updated) {
          void messageApi.success(`Товар «${updated.title}» оновлено`);
          setModalOpen(false);
          setEditingProduct(null);
        } else {
          void messageApi.error('Не вдалося оновити товар');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (product: Product) => {
    const ok = await deleteProduct(product.id);
    if (ok) {
      void messageApi.success(`Товар «${product.title}» видалено`);
    } else {
      void messageApi.error('Не вдалося видалити товар');
    }
  };

  const handleReset = () => {
    resetFilters();
    setSortOrder('none');
  };

  return (
    <div className={styles.page}>
      {contextHolder}
      <Navbar />

      <main className={styles.container}>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Світ ігор і хобі</h1>
            <p className={styles.subtitle}>
              Каталог настільних ігор та товарів для хобі
            </p>
          </div>

          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
          >
            Додати товар
          </Button>
        </div>

        <Card className={styles.filterCard} style={{ marginBottom: 24 }}>
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} md={6}>
              <Input.Search
                allowClear
                placeholder="Пошук за назвою або описом..."
                value={filters.search}
                onChange={(e) => setFilters({ search: e.target.value })}
              />
            </Col>

            <Col xs={24} sm={12} md={4}>
              <Select
                style={{ width: '100%' }}
                value={filters.itemType}
                onChange={(value: 'all' | ItemType) =>
                  setFilters({ itemType: value })
                }
                options={[
                  { value: 'all', label: 'Усі позиції' },
                  { value: 'game', label: 'Настільні ігри' },
                  { value: 'hobby', label: 'Товари для хобі' },
                ]}
              />
            </Col>

            <Col xs={24} sm={12} md={4}>
              <Select
                style={{ width: '100%' }}
                value={filters.categoryId}
                onChange={(value: string) => setFilters({ categoryId: value })}
                options={[
                  { value: 'all', label: 'Усі категорії' },
                  ...categories.map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                  })),
                ]}
              />
            </Col>

            <Col xs={24} sm={12} md={4}>
              <Select
                style={{ width: '100%' }}
                value={sortOrder}
                onChange={(value: 'none' | 'asc' | 'desc') => setSortOrder(value)}
                options={[
                  { value: 'none', label: 'Без сортування' },
                  { value: 'asc', label: 'Ціна: від дешевих' },
                  { value: 'desc', label: 'Ціна: від дорогих' },
                ]}
              />
            </Col>

            <Col xs={12} md={3}>
              <Space>
                <Switch
                  size="small"
                  checked={filters.onlyInStock}
                  onChange={(checked: boolean) =>
                    setFilters({ onlyInStock: checked })
                  }
                />
                <span>В наявності</span>
              </Space>
            </Col>

            <Col xs={12} md={3} style={{ textAlign: 'right' }}>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                Скинути
              </Button>
            </Col>
          </Row>
        </Card>

        {error && (
          <Alert
            type="error"
            showIcon
            message={error}
            style={{ marginBottom: 20 }}
          />
        )}

        {loading && products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <Spin size="large" />
          </div>
        ) : products.length === 0 ? (
          <Card>
            <Empty description="За обраними фільтрами товарів не знайдено">
              <Button type="primary" onClick={handleReset}>
                Скинути фільтри
              </Button>
            </Empty>
          </Card>
        ) : (
          <Row gutter={[20, 20]}>
            {sortedProducts.map((product) => {
              const isGame = product.itemType === 'game';
              const categoryTitle =
                categoryNameMap[product.categoryId] ?? 'Без категорії';

              return (
                <Col key={product.id} xs={24} sm={12} lg={8}>
                  <Card
                    hoverable
                    className={styles.card}
                    cover={
                      <Image
                        src={product.image}
                        alt={product.title}
                        preview={false}
                        width="100%"
                        height={220}
                        style={{ objectFit: 'contain', background: '#ffffff', padding: 8 }}
                        fallback="/images/placeholder.svg"
                      />
                  }
                >
                    <div className={styles.tagsRow}>
                      <Tag color={isGame ? 'orange' : 'volcano'}>
                        {isGame ? 'Настільна гра' : 'Хобі'}
                      </Tag>
                      <Tag color={product.inStock ? 'green' : 'default'}>
                        {product.inStock ? 'В наявності' : 'Немає'}
                      </Tag>
                    </div>

                    <div className={styles.categoryText}>{categoryTitle}</div>

                    <Link
                      href={`/products/${product.id}`}
                      className={styles.productTitle}
                    >
                      {product.title}
                    </Link>

                    <div className={styles.infoLine}>
                      {isGame ? 'Гравці:' : 'Рівень:'}{' '}
                      <strong>{product.playersOrLevel}</strong>
                    </div>
                    <div className={styles.infoLine}>
                      {isGame ? 'Час партії:' : 'Деталі:'}{' '}
                      <strong>{product.timeOrPieces}</strong>
                    </div>
                    <div className={styles.infoLine}>
                      Вік: <strong>{product.age}</strong>
                    </div>

                    <p className={styles.desc}>{product.description}</p>

                    <div className={styles.footerRow}>
                      <span className={styles.price}>{product.price} грн</span>
                      <Button
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => router.push(`/products/${product.id}`)}
                      >
                        Деталі
                      </Button>
                    </div>

                    <div className={styles.actionsRow}>
                      <Button
                        icon={<EditOutlined />}
                        onClick={() => handleOpenEdit(product)}
                        block
                      >
                        Змінити
                      </Button>

                      <Popconfirm
                        title="Видалити товар?"
                        description={`Видалити «${product.title}»?`}
                        okText="Видалити"
                        cancelText="Скасувати"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => void handleDelete(product)}
                      >
                        <Button danger icon={<DeleteOutlined />}>
                          Видалити
                        </Button>
                      </Popconfirm>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </main>

      <ProductModal
        open={modalOpen}
        mode={modalMode}
        initialProduct={editingProduct}
        categories={categories}
        submitting={submitting}
        onCancel={handleCloseModal}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}