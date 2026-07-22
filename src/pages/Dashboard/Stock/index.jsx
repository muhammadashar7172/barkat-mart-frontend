import { useState, useEffect } from 'react'
import { api } from '@/config/api'
import { Button, Card, Col, Form, Input, InputNumber, Modal, Row, Select, Space, Table, Tag, Typography, Alert } from 'antd'
import { PlusOutlined, WarningOutlined, MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons'
import { formatCurrency, formatDateTime } from '@/utils/format'

const { Title, Text } = Typography
const { Item } = Form
const { Option } = Select

const Stock = () => {
  const [products, setProducts] = useState([])
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [adjustType, setAdjustType] = useState('add')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [adjustQty, setAdjustQty] = useState(1)
  const [adjustNote, setAdjustNote] = useState('')
  const [showOutOfStock, setShowOutOfStock] = useState(false)

  const remainingProducts = products.filter(p => (p.stock ?? 0) > 0)
  const visibleProducts = showOutOfStock ? products : remainingProducts

  const fetchData = async () => {
    try {
      const data = await api.get('/stock')
      setProducts(data.products)
      setMovements(data.movements)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() // eslint-disable-line react-hooks/set-state-in-effect
  }, [])

  const handleAdjust = async () => {
    if (!selectedProduct || !adjustQty || adjustQty <= 0) {
      window.toastify('Select a product and valid quantity', 'error')
      return
    }

    try {
      await api.post('/stock', {
        productId: selectedProduct,
        type: adjustType === 'add' ? 'in' : 'out',
        quantity: adjustQty,
        note: adjustNote || (adjustType === 'add' ? 'Stock added' : 'Stock removed')
      })
      window.toastify(`Stock ${adjustType === 'add' ? 'added' : 'removed'} successfully`, 'success')
      setModalOpen(false)
      setAdjustQty(1)
      setAdjustNote('')
      fetchData()
    } catch (err) {
      window.toastify(err.error || 'Failed to update stock', 'error')
    }
  }

  const lowStockProducts = products.filter(p => (p.stock ?? 0) <= 5)
  const outOfStock = products.filter(p => (p.stock ?? 0) === 0)

  const columns = [
    { title: 'Product', dataIndex: 'name', key: 'name' },
    {
      title: 'Current Stock', dataIndex: 'stock', key: 'stock',
      render: (stock) => {
        const s = stock ?? 0
        if (s === 0) return <Tag color="red">Unavailable</Tag>
        if (s <= 5) return <Tag color="orange">{s}</Tag>
        return <Tag color="green">{s}</Tag>
      },
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, r) => {
        const s = r.stock ?? 0
        if (s === 0) return <Tag color="red">Out of Stock</Tag>
        if (s <= 5) return <Tag color="orange">Low Stock</Tag>
        return <Tag color="green">In Stock</Tag>
      },
    },
    { title: 'Sale Price', dataIndex: 'price', key: 'price', render: (v, r) => `Rs ${formatCurrency(v)} / ${r.unit || 'pcs'}` },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Button size="small" onClick={() => { setSelectedProduct(record._id); setModalOpen(true) }}>
          Adjust Stock
        </Button>
      ),
    },
  ]

  const movementColumns = [
    { title: 'Date', dataIndex: 'createdAt', key: 'createdAt', render: (v) => formatDateTime(v) },
    { title: 'Product', dataIndex: 'productName', key: 'productName' },
    {
      title: 'Type', dataIndex: 'type', key: 'type',
      render: (type) => type === 'in'
        ? <Tag icon={<PlusCircleOutlined />} color="green">Stock In</Tag>
        : <Tag icon={<MinusCircleOutlined />} color="red">Stock Out</Tag>,
    },
    { title: 'Qty', dataIndex: 'quantity', key: 'quantity' },
    { title: 'Note', dataIndex: 'note', key: 'note' },
  ]

  return (
    <>
      <Title level={3}>Stock Management</Title>

      {outOfStock.length > 0 && (
        <Alert message={`${outOfStock.length} product(s) are out of stock!`} type="error" showIcon className="mb-3" />
      )}

      {lowStockProducts.length > 0 && outOfStock.length === 0 && (
        <Alert
          message={`${lowStockProducts.length} product(s) have low stock (<=5 items)`}
          type="warning" showIcon icon={<WarningOutlined />} className="mb-3"
        />
      )}

      <Row gutter={[16, 16]} className="mb-4">
        <Col xs={24} sm={8}>
          <Card size="small">
            <Text type="secondary">In Stock</Text>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#2a9d8f' }}>{remainingProducts.length}</div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Text type="secondary">Low Stock</Text>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#e76f51' }}>{lowStockProducts.length}</div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card size="small">
            <Text type="secondary">Out of Stock</Text>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#e63946' }}>{outOfStock.length}</div>
          </Card>
        </Col>
      </Row>

      <Card
        title={`Inventory (${visibleProducts.length} products)`}
        extra={
          <Space>
            <Button size="small" type={showOutOfStock ? 'primary' : 'default'} onClick={() => setShowOutOfStock(!showOutOfStock)}>
              {showOutOfStock ? 'Showing All' : 'Hide Out of Stock'}
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setSelectedProduct(null); setModalOpen(true) }}>Adjust Stock</Button>
          </Space>
        }
        className="mb-4"
      >
        <Table dataSource={visibleProducts} columns={columns} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 'max-content' }} />
      </Card>

      <Card title="Stock Movement History">
        <Table dataSource={movements} columns={movementColumns} rowKey="_id" pagination={{ pageSize: 10 }} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title="Adjust Stock"
        open={modalOpen}
        onOk={handleAdjust}
        onCancel={() => { setModalOpen(false); setAdjustQty(1); setAdjustNote('') }}
      >
        <Form layout="vertical">
          <Item label="Product">
            <Select placeholder="Select a product" value={selectedProduct} onChange={setSelectedProduct} showSearch optionFilterProp="children">
              {products.map(p => (
                <Option key={p._id} value={p._id}>
                  {p.name} (Current: {p.stock ?? 0})
                </Option>
              ))}
            </Select>
          </Item>
          <Item label="Type">
            <Select value={adjustType} onChange={setAdjustType}>
              <Option value="add">Stock In (Add)</Option>
              <Option value="remove">Stock Out (Remove)</Option>
            </Select>
          </Item>
          <Item label="Quantity">
            <InputNumber min={1} value={adjustQty} onChange={setAdjustQty} style={{ width: '100%' }} />
          </Item>
          <Item label="Note (optional)">
            <Input value={adjustNote} onChange={(e) => setAdjustNote(e.target.value)} placeholder="e.g. New shipment received" />
          </Item>
        </Form>
      </Modal>
    </>
  )
}

export default Stock
