'use client';

import {
  Form,
  Image,
  Input,
  InputNumber,
  Modal,
  Select,
  Switch,
} from 'antd';
import { CreateProductDto, ItemType } from '@/types/shop';
import { ProductModalProps } from '@/types/context';
import styles from './ProductModal.module.css';

const IMAGE_OPTIONS = [
  { value: '/images/1.jpg', label: 'Фото 1 — Монополія' },
  { value: '/images/2.jpg', label: 'Фото 2 — Шахи' },
  { value: '/images/3.jpg', label: 'Фото 3 — Ігри для пар' },
  { value: '/images/4.jpg', label: 'Фото 4 — Аліас' },
  { value: '/images/5.jpg', label: 'Фото 5 — Мафія' },
  { value: '/images/6.jpg', label: 'Фото 6 — Dixit' },
  { value: '/images/7.jpg', label: 'Фото 7 — Конструктор LEGO' },
  { value: '/images/8.jpg', label: 'Фото 8 — Пазл' },
  { value: '/images/9.jpg', label: 'Фото 9 — Фарби' },
  { value: '/images/placeholder.svg', label: 'Без зображення' },
];

export function ProductModal({
  open,
  mode,
  initialProduct,
  categories,
  submitting,
  onCancel,
  onSubmit,
}: ProductModalProps) {
  const [form] = Form.useForm<CreateProductDto>();
  const selectedType: ItemType = Form.useWatch('itemType', form) ?? 'game';
  const selectedImage: string | undefined = Form.useWatch('image', form);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await onSubmit(values, initialProduct?.id);
    } catch {
    }
  };

  const defaultCategoryId =
    categories.find((c) => c.type === 'game')?.id ?? categories[0]?.id;

  const initialValues: CreateProductDto =
    mode === 'edit' && initialProduct
      ? {
          title: initialProduct.title,
          categoryId: initialProduct.categoryId,
          itemType: initialProduct.itemType,
          price: initialProduct.price,
          playersOrLevel: initialProduct.playersOrLevel,
          timeOrPieces: initialProduct.timeOrPieces,
          age: initialProduct.age,
          inStock: initialProduct.inStock,
          image: initialProduct.image,
          description: initialProduct.description,
        }
      : {
          title: '',
          categoryId: defaultCategoryId,
          itemType: 'game',
          price: 500,
          playersOrLevel: '2–4 гравці',
          timeOrPieces: '45–60 хв',
          age: '10+',
          inStock: true,
          image: '/images/placeholder.svg',
          description: '',
        };

  return (
    <Modal
      title={mode === 'create' ? 'Додати новий товар' : 'Редагувати товар'}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      confirmLoading={submitting}
      okText={mode === 'create' ? 'Створити' : 'Зберегти'}
      cancelText="Скасувати"
      width={620}
      destroyOnHidden
    >
      <Form<CreateProductDto>
        key={initialProduct?.id ?? 'new'}
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={initialValues}
      >
        <Form.Item
          name="title"
          label="Назва товару"
          rules={[{ required: true, message: 'Введіть назву товару' }]}
        >
          <Input placeholder="Наприклад: Крила або Дерев'яний 3D-пазл" />
        </Form.Item>

        <div className={styles.rowTwoCols}>
          <Form.Item
            name="itemType"
            label="Тип позиції"
            rules={[{ required: true, message: 'Оберіть тип позиції' }]}
          >
            <Select
              onChange={() => form.setFieldValue('categoryId', undefined)}
              options={[
                { value: 'game', label: 'Настільна гра' },
                { value: 'hobby', label: 'Товар для хобі' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label="Категорія"
            rules={[{ required: true, message: 'Оберіть категорію' }]}
          >
            <Select
              placeholder="Оберіть категорію"
              options={categories
                .filter((cat) => cat.type === selectedType)
                .map((cat) => ({ value: cat.id, label: cat.name }))}
            />
          </Form.Item>
        </div>

        <div className={styles.rowTwoCols}>
          <Form.Item
            name="price"
            label="Ціна (грн)"
            rules={[{ required: true, message: 'Вкажіть ціну' }]}
          >
            <InputNumber
              min={0}
              step={10}
              style={{ width: '100%' }}
              placeholder="Наприклад: 950"
            />
          </Form.Item>

          <Form.Item
            name="age"
            label="Вікове обмеження"
            rules={[{ required: true, message: 'Вкажіть вік' }]}
          >
            <Input placeholder="Наприклад: 10+ або 14+" />
          </Form.Item>
        </div>

        <div className={styles.rowTwoCols}>
          <Form.Item
            name="playersOrLevel"
            label={
              selectedType === 'game'
                ? 'Кількість гравців'
                : 'Складність / Рівень'
            }
            rules={[{ required: true, message: 'Заповніть це поле' }]}
          >
            <Input
              placeholder={
                selectedType === 'game'
                  ? 'Наприклад: 2–4 гравці'
                  : 'Наприклад: Складність: Середня'
              }
            />
          </Form.Item>

          <Form.Item
            name="timeOrPieces"
            label={
              selectedType === 'game'
                ? 'Тривалість партії'
                : 'Кількість деталей / елементів'
            }
            rules={[{ required: true, message: 'Заповніть це поле' }]}
          >
            <Input
              placeholder={
                selectedType === 'game'
                  ? 'Наприклад: 60–90 хв'
                  : 'Наприклад: 240 деталей'
              }
            />
          </Form.Item>
        </div>

        <Form.Item name="image" label="Зображення">
          <Select options={IMAGE_OPTIONS} placeholder="Оберіть зображення" />
        </Form.Item>

        {selectedImage && (
          <Image
            src={selectedImage}
            alt="Попередній перегляд"
            height={120}
            style={{ objectFit: 'cover', borderRadius: 8, marginBottom: 16 }}
            fallback="/images/placeholder.svg"
          />
        )}

        <Form.Item name="description" label="Опис">
          <Input.TextArea
            rows={3}
            placeholder="Короткий опис гри або набору для хобі..."
          />
        </Form.Item>

        <Form.Item
          name="inStock"
          label="Наявність на складі"
          valuePropName="checked"
        >
          <Switch checkedChildren="В наявності" unCheckedChildren="Немає" />
        </Form.Item>
      </Form>
    </Modal>
  );
}