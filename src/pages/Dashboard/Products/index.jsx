import { useState, useEffect, useRef } from 'react'
import { api } from '@/config/api'
import { Button, Card, Col, Form, Image, Input, InputNumber, Modal, Row, Select, Space, Table, Tag, Typography, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { formatCurrency } from '@/utils/format'

const { Title } = Typography
const { Item } = Form
const { TextArea } = Input

const Products = () => {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [form] = Form.useForm()
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const previewUrlRef = useRef(null)

  const fetchData = async () => {
    try {
      const [prodData, catData] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
      ])
      setProducts(prodData)
      setCategories(catData)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() // eslint-disable-line react-hooks/set-state-in-effect
  }, [])

  const openCreate = () => {
    setEditingProduct(null)
    form.resetFields()
    setImageFile(null)
    setImagePreview(null)
    setModalOpen(true)
  }

  const openEdit = (product) => {
    setEditingProduct(product)
    form.setFieldsValue(product)
    setImageFile(null)
    setImagePreview(product.images?.[0] || null)
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    await api.delete(`/products/${id}`)
    window.toastify('Product deleted', 'success')
    fetchData()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setUploading(true)

      const formData = new FormData()
      formData.append('name', values.name)
      formData.append('category', values.category)
      formData.append('unit', values.unit || (values.category === 'groceries' ? 'KG' : 'pcs'))
      formData.append('price', Number(values.price))
      formData.append('stock', Number(values.stock))
      formData.append('description', values.description || '')
      if (imageFile) formData.append('images', imageFile)

      if (editingProduct) {
        await api.uploadPut(`/products/${editingProduct._id}`, formData)
        window.toastify('Product updated', 'success')
      } else {
        await api.upload('/products', formData)
        window.toastify('Product created', 'success')
      }

      setModalOpen(false)
      fetchData()
    } catch (err) {
      window.toastify(err?.error || err?.message || 'Failed to save product', 'error')
    } finally {
      setUploading(false)
    }
  }

  const columns = [
    { title: 'Image', dataIndex: 'images', render: (imgs) => <Image width={60} src={imgs?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=60&h=60&fit=crop'} /> },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Category', dataIndex: 'category', key: 'category', render: (v) => <Tag>{v}</Tag> },
    { title: 'Sale Price', dataIndex: 'price', key: 'price', render: (v, r) => `Rs ${formatCurrency(v)} / ${r.unit || 'pcs'}` },
    { title: 'Stock', dataIndex: 'stock', key: 'stock', render: (v) => v ?? '-' },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete this product?" onConfirm={() => handleDelete(record._id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Row justify="space-between" align="middle" className="mb-3">
        <Col><Title level={3}>Products</Title></Col>
        <Col><Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Add Product</Button></Col>
      </Row>
      <Card>
        <Table dataSource={products} columns={columns} rowKey="_id" loading={loading} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => { setModalOpen(false); setImagePreview(null); setImageFile(null) }}
        confirmLoading={uploading}
        width={Math.min(600, window.innerWidth - 48)}
        style={{ maxWidth: 'calc(100vw - 48px)' }}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Item label="Name" name="name" rules={[{ required: true }]}>
                <Input />
              </Item>
            </Col>
            <Col xs={24} sm={12}>
              <Item label="Category" name="category" rules={[{ required: true }]}>
                <Select
                  showSearch
                  allowClear
                  placeholder="Select or type category"
                  options={categories.map(c => ({ value: c.name, label: c.name }))}
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(val) => {
                    if (!editingProduct) form.setFieldValue('unit', val === 'Groceries' ? 'KG' : 'pcs')
                  }}
                  dropdownRender={(menu) => menu}
                  notFoundContent="Type to add new category"
                />
              </Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Item label="Sale Price" name="price" rules={[{ required: true }]}>
                <InputNumber min={0} prefix="Rs" style={{ width: '100%' }} />
              </Item>
            </Col>
            <Col xs={24} sm={12}>
              <Item label="Unit" name="unit">
                <Select
                  options={[
                    { value: 'pcs', label: 'pcs' },
                    { value: 'KG', label: 'KG' },
                    { value: 'L', label: 'L' },
                    { value: 'dozen', label: 'dozen' },
                    { value: 'pack', label: 'pack' },
                  ]}
                />
              </Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Item label="Stock" name="stock" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Item>
            </Col>
          </Row>
          <Item label="Description" name="description">
            <TextArea rows={3} />
          </Item>
          <Item label="Image">
            <Input type="file" accept="image/*" onChange={e => {
              const file = e.target.files[0]
              setImageFile(file)
              if (file) {
                if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
                const url = URL.createObjectURL(file)
                previewUrlRef.current = url
                setImagePreview(url)
              }
            }} />
            {imagePreview && (
              <div style={{ marginTop: 8 }}>
                <Image width={120} src={imagePreview} />
              </div>
            )}
          </Item>
        </Form>
      </Modal>
    </>
  )
}

export default Products
