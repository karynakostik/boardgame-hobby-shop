'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Navbar } from '@/components/Navbar';
import { CategoryModal } from '@/components/CategoryModal';
import { useShop } from '@/context/ShopContext';
import { Category, CreateCategoryDto, ItemType, Product } from '@/types/shop';
import { ModalMode } from '@/types/context';
import styles from './Categories.module.css';

export default function CategoriesPage() {
  const { categories, addCategory, updateCategory, deleteCategory } = useShop();

  const [messageApi, contextHolder] = message.useMessage();
  const [search, setSearch] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<'all' | ItemType>('all');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [counts, setCounts] = useState<Record<string, number>>({});

  const loadCounts = async () => {
    try {
      const params = new URLSearchParams({
        search: '',
        categoryId: 'all',
        itemType: 'all',
        onlyInStock: 'false',
      });
      const response = await fetch(`/api/products?${params.toString()}`, {
        cache: 'no-store',
      });
      if (!response.ok) return;
      const data = (await response.json()) as Product[];
      const map: Record<string, number> = {};
      for (const p of data) {
        map[p.categoryId] = (map[p.categoryId] ?? 0) + 1;
      }
      setCounts(map);
    } catch {
    }
  };

  useEffect(() => {
    void loadCounts();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter((cat) => {
      const matchesType = typeFilter === 'all' || cat.type === typeFilter;
      const matchesSearch =
        q === '' ||
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [categories, search, typeFilter]);

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingCategory(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setModalMode('edit');
    setEditingCategory(category);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!submitting) {
      setModalOpen(false);
      setEditingCategory(null);
    }
  };

  const handleSubmit = async (values: CreateCategoryDto, editingId?: string) => {
    setSubmitting(true);
    try {
      if (modalMode === 'create') {
        const created = await addCategory(values);
        if (created) {
          void messageApi.success(`Категорію «${created.name}» додано`);
          setModalOpen(false);
        } else {
          void messageApi.error('Не вдалося додати категорію');
        }
      } else if (editingId) {
        const updated = await updateCategory(editingId, values);
        if (updated) {
          void messageApi.success(`Категорію «${updated.name}» оновлено`);
          setModalOpen(false);
          setEditingCategory(null);
        } else {
          void messageApi.error(
            'Не вдалося оновити категорію (тип не можна змінити, якщо в ній є товари)'
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const result = await deleteCategory(category.id);
    if (result.ok) {
      void messageApi.success(`Категорію «${category.name}» видалено`);
    } else {
      void messageApi.error(result.error ?? 'Не вдалося видалити категорію');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
  };

  const columns: ColumnsType<Category> = [
    {
      title: 'Назва',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name, 'uk'),
    },
    {
      title: 'Тип',
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (type: ItemType) => (
        <Tag color={type === 'game' ? 'orange' : 'volcano'}>
          {type === 'game' ? 'Гра' : 'Хобі'}
        </Tag>
      ),
    },
    {
      title: 'Опис',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Товарів',
      key: 'count',
      width: 100,
      align: 'center',
      render: (_, record) => counts[record.id] ?? 0,
    },
    {
      title: 'Дії',
      key: 'actions',
      width: 240,
      render: (_, record) => {
        const hasProducts = (counts[record.id] ?? 0) > 0;
        return (
          <Space>
            <Button icon={<EditOutlined />} onClick={() => handleOpenEdit(record)}>
              Змінити
            </Button>
            <Tooltip
              title={hasProducts ? 'Спочатку видаліть або перенесіть товари цієї категорії' : ''}
            >
              <Popconfirm
                title="Видалити категорію?"
                description={`Видалити «${record.name}»?`}
                okText="Видалити"
                cancelText="Скасувати"
                okButtonProps={{ danger: true }}
                disabled={hasProducts}
                onConfirm={() => void handleDelete(record)}
              >
                <Button danger icon={<DeleteOutlined />} disabled={hasProducts}>
                  Видалити
                </Button>
              </Popconfirm>
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  return (
    <div className={styles.page}>
      {contextHolder}
      <Navbar />

      <main className={styles.container}>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.title}>Категорії</h1>
            <p className={styles.subtitle}>Керування категоріями товарів</p>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
          >
            Додати категорію
          </Button>
        </div>

        <Card className={styles.filterCard} style={{ marginBottom: 24 }}>
          <Row gutter={[12, 12]} align="middle">
            <Col xs={24} md={10}>
              <Input.Search
                allowClear
                placeholder="Пошук за назвою або описом..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Col>
            <Col xs={12} md={7}>
              <Select
                style={{ width: '100%' }}
                value={typeFilter}
                onChange={(value: 'all' | ItemType) => setTypeFilter(value)}
                options={[
                  { value: 'all', label: 'Усі типи' },
                  { value: 'game', label: 'Настільні ігри' },
                  { value: 'hobby', label: 'Хобі' },
                ]}
              />
            </Col>
            <Col xs={12} md={7} style={{ textAlign: 'right' }}>
              <Button icon={<ReloadOutlined />} onClick={resetFilters}>
                Скинути
              </Button>
            </Col>
          </Row>
        </Card>

        <Card className={styles.tableCard}>
          <Table<Category>
            rowKey="id"
            columns={columns}
            dataSource={filtered}
            pagination={{ pageSize: 8, hideOnSinglePage: true }}
            locale={{ emptyText: 'Категорій не знайдено' }}
            scroll={{ x: 700 }}
          />
        </Card>
      </main>

      <CategoryModal
        open={modalOpen}
        mode={modalMode}
        initialCategory={editingCategory}
        submitting={submitting}
        onCancel={handleCloseModal}
        onSubmit={handleSubmit}
      />
    </div>
  );
}