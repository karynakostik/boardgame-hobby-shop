'use client';

import { Form, Input, Modal, Select } from 'antd';
import { CreateCategoryDto } from '@/types/shop';
import { CategoryModalProps } from '@/types/context';

export function CategoryModal({
  open,
  mode,
  initialCategory,
  submitting,
  onCancel,
  onSubmit,
}: CategoryModalProps) {
  const [form] = Form.useForm<CreateCategoryDto>();

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await onSubmit(values, initialCategory?.id);
    } catch {
    }
  };

    const initialValues: CreateCategoryDto =
    mode === 'edit' && initialCategory
      ? {
          name: initialCategory.name,
          type: initialCategory.type,
          description: initialCategory.description,
        }
      : { name: '', type: 'game', description: '' };

  return (
    <Modal
      title={mode === 'create' ? 'Додати категорію' : 'Редагувати категорію'}
      open={open}
      onOk={handleOk}
      onCancel={onCancel}
      confirmLoading={submitting}
      okText={mode === 'create' ? 'Створити' : 'Зберегти'}
      cancelText="Скасувати"
      destroyOnHidden
    >
      <Form<CreateCategoryDto>
        key={initialCategory?.id ?? 'new'}
        form={form}
        layout="vertical"
        preserve={false}
        initialValues={initialValues}
      >
        <Form.Item
          name="name"
          label="Назва категорії"
          rules={[{ required: true, message: 'Введіть назву категорії' }]}
        >
          <Input placeholder="Наприклад: Кооперативні ігри" />
        </Form.Item>

        <Form.Item
          name="type"
          label="Тип"
          rules={[{ required: true, message: 'Оберіть тип' }]}
          extra={mode === 'edit' ? 'Тип можна змінити, лише якщо в категорії немає товарів' : undefined}
        >
          <Select
            options={[
              { value: 'game', label: 'Настільні ігри' },
              { value: 'hobby', label: 'Хобі' },
            ]}
          />
        </Form.Item>

        <Form.Item name="description" label="Опис">
          <Input.TextArea rows={3} placeholder="Короткий опис категорії..." />
        </Form.Item>
      </Form>
    </Modal>
  );
}