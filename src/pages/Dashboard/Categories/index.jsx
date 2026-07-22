import { useState, useEffect } from 'react'
import { api } from '@/config/api'
import { Button, Card, Col, Form, Input, Modal, Popconfirm, Row, Table, Typography } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { formatDate } from '@/utils/format'

const { Title } = Typography
const { Item } = Form

const Categories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()

  const fetchCategories = async () => {
    try {
      const data = await api.get('/categories')
      setCategories(data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCategories() // eslint-disable-line react-hooks/set-state-in-effect
  }, [])

  const handleCreate = async () => {
    try {
      const values = await form.validateFields()
      await api.post('/categories', { name: values.name })
      window.toastify('Category created', 'success')
      setModalOpen(false)
      form.resetFields()
      fetchCategories()
    } catch (err) {
      if (err?.error) window.toastify(err.error, 'error')
    }
  }

  const handleDelete = async (id) => {
    await api.delete(`/categories/${id}`)
    window.toastify('Category deleted', 'success')
    fetchCategories()
  }

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Created', dataIndex: 'createdAt', key: 'createdAt', render: (v) => formatDate(v) },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Popconfirm title="Delete this category?" onConfirm={() => handleDelete(record._id)}>
          <Button icon={<DeleteOutlined />} danger />
        </Popconfirm>
      ),
    },
  ]

  return (
    <>
      <Row justify="space-between" align="middle" className="mb-3">
        <Col><Title level={3}>Categories</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>Add Category</Button></Col>
      </Row>
      <Card>
        <Table dataSource={categories} columns={columns} rowKey="_id" loading={loading} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title="Add Category"
        open={modalOpen}
        onOk={handleCreate}
        onCancel={() => { setModalOpen(false); form.resetFields() }}
      >
        <Form form={form} layout="vertical">
          <Item label="Category Name" name="name" rules={[{ required: true, message: 'Please enter a category name' }]}>
            <Input placeholder="e.g. Groceries" />
          </Item>
        </Form>
      </Modal>
    </>
  )
}

export default Categories
