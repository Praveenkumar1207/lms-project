import {useCallback, useEffect, useState} from 'react';
import {Button, Card, Form, Input, Modal, Popconfirm, Space, message} from 'antd';
import {DeleteOutlined, EditOutlined, PlusOutlined} from '@ant-design/icons';

import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../../services/categoryService';
import PageHeader from '../shared/components/PageHeader';
import DataTable from '../shared/components/DataTable';
import EmptyState from '../shared/components/EmptyState';

/**
 * TenantAdmin CategoriesPage
 *
 * Full CRUD for course categories.
 */
function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listCategories();
      setCategories(res.data ?? []);
    } catch {
      message.error('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCategories();
  }, [fetchCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    form.setFieldsValue({name: category.name, description: category.description});
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingCategory) {
        await updateCategory(editingCategory._id, values);
        message.success('Category updated.');
      } else {
        await createCategory(values);
        message.success('Category created.');
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (categoryId) => {
    try {
      await deleteCategory(categoryId);
      message.success('Category deleted.');
      fetchCategories();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to delete.');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span className='font-medium text-text1'>{text}</span>,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text) => <span className='text-text3'>{text ?? '—'}</span>,
    },
    {
      title: 'Courses',
      dataIndex: 'courseCount',
      key: 'courseCount',
      render: (n) => <span className='text-text3'>{n ?? 0}</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size='small'>
          <Button
            type='text'
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          />
          <Popconfirm
            title='Delete this category?'
            onConfirm={() => handleDelete(record._id)}
            okText='Delete'
            okButtonProps={{danger: true}}
          >
            <Button type='text' danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Categories'
        subtitle='Organise courses by category.'
        action={
          <Button type='primary' icon={<PlusOutlined />} onClick={openCreateModal}>
            Add Category
          </Button>
        }
      />

      <Card className='border-border bg-surface shadow-sm'>
        {categories.length === 0 && !loading ? (
          <EmptyState
            title='No categories yet'
            description='Add categories to organise your courses.'
            actionLabel='Add Category'
            onAction={openCreateModal}
          />
        ) : (
          <DataTable
            columns={columns}
            dataSource={categories}
            loading={loading}
            emptyText='No categories found.'
          />
        )}
      </Card>

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'New Category'}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout='vertical'
          onFinish={handleSubmit}
          className='mt-4'
        >
          <Form.Item
            name='name'
            label='Category Name'
            rules={[{required: true, message: 'Enter a category name.'}]}
          >
            <Input placeholder='e.g. Programming, Design' />
          </Form.Item>
          <Form.Item name='description' label='Description'>
            <Input.TextArea rows={3} placeholder='Optional description' />
          </Form.Item>
          <div className='flex justify-end gap-2 pt-2'>
            <Button onClick={() => setModalOpen(false)} disabled={submitting}>Cancel</Button>
            <Button type='primary' htmlType='submit' loading={submitting}>
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default CategoriesPage;
