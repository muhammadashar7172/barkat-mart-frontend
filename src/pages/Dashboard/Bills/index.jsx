import { useState, useEffect, useRef } from 'react'
import { api } from '@/config/api'
import { Button, Card, Modal, Table, Tag, Typography, Space } from 'antd'
import { PrinterOutlined, EyeOutlined } from '@ant-design/icons'
import { formatDate, formatDateTime, formatCurrency } from '@/utils/format'

const { Title, Text } = Typography

const statusColors = {
  pending: 'orange', confirmed: 'blue', shipped: 'purple',
  delivered: 'green', cancelled: 'red',
}

const Bills = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [billModal, setBillModal] = useState(null)
  const printRef = useRef()

  useEffect(() => {
    api.get('/orders')
      .then(data => setOrders(data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  const generateBillNumber = (id) => `BILL-${id?.slice(-8).toUpperCase()}`

  const handlePrint = () => {
    const content = printRef.current
    if (!content) return
    const win = window.open('', '_blank')
    const doc = win.document
    doc.write('<!DOCTYPE html>')
    doc.write('<html><head><title>' + generateBillNumber(billModal._id) + '</title>')
    doc.write('<style>')
    doc.write('body{font-family:Arial,sans-serif;padding:40px;max-width:780px;margin:auto}')
    doc.write('h1{text-align:center;color:#1d3557;margin-bottom:4px}')
    doc.write('.subtitle{text-align:center;color:#666;margin-bottom:30px}')
    doc.write('table{width:100%;border-collapse:collapse;margin:20px 0}')
    doc.write('th,td{padding:10px 12px;text-align:left;border-bottom:1px solid #ddd}')
    doc.write('th{background:#1d3557;color:#fff}')
    doc.write('.footer{text-align:center;margin-top:40px;color:#999;font-size:.85rem;border-top:1px solid #ddd;padding-top:20px}')
    doc.write('</style></head><body>')
    doc.write(content.innerHTML)
    doc.write('<div class="footer">Thank you for shopping at Barkat Mart!</div>')
    doc.write('<scr' + 'ipt>window.print();window.close();</scr' + 'ipt>')
    doc.write('</body></html>')
    doc.close()
  }

  const columns = [
    { title: 'Bill No.', dataIndex: '_id', key: '_id', render: (id) => generateBillNumber(id) },
    {
      title: 'Customer', key: 'customer',
      render: (_, r) => r.userName || 'N/A',
    },
    { title: 'Items', dataIndex: 'items', key: 'items', render: (items) => items?.length || 0 },
    {
      title: 'Amount', dataIndex: 'total', key: 'total',
      render: (v) => <span style={{ color: '#2a9d8f', fontWeight: 600 }}>Rs {formatCurrency(v)}</span>,
    },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (s) => <Tag color={statusColors[s]}>{s}</Tag>,
    },
    {
      title: 'Date', dataIndex: 'createdAt', key: 'createdAt',
      render: (v) => formatDate(v),
    },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Space>
          <Button icon={<EyeOutlined />} onClick={() => setBillModal(record)}>View Bill</Button>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Title level={3}>Bill Records</Title>
      <Card>
        <Table dataSource={orders} columns={columns} rowKey="_id" loading={loading} pagination={{ pageSize: 10 }} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title={`Bill - ${billModal ? generateBillNumber(billModal._id) : ''}`}
        open={!!billModal}
        onCancel={() => setBillModal(null)}
        footer={
          <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>
            Print Bill
          </Button>
        }
        width={Math.min(700, window.innerWidth - 48)}
        style={{ maxWidth: 'calc(100vw - 48px)' }}
      >
        {billModal && (
          <div ref={printRef}>
            <h1 style={{ textAlign: 'center', color: '#1d3557', marginBottom: 4 }}>Barkat Mart</h1>
            <p style={{ textAlign: 'center', color: '#666', marginBottom: 24 }}>Invoice / Bill</p>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <Text strong>Bill No:</Text> {generateBillNumber(billModal._id)}<br />
                <Text strong>Date:</Text> {formatDateTime(billModal.createdAt)}<br />
                <Text strong>Status:</Text>{' '}
                <Tag color={statusColors[billModal.status]}>{billModal.status}</Tag>
              </div>
              <div style={{ textAlign: 'right' }}>
                <Text strong>Customer:</Text> {billModal.userName || 'N/A'}<br />
                <Text strong>Phone:</Text> {billModal.phone || 'N/A'}<br />
                <Text strong>Address:</Text> {billModal.address || 'N/A'}
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', margin: '20px 0' }}>
                <thead>
                  <tr style={{ background: '#1d3557', color: '#fff' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left' }}>#</th>
                    <th style={{ padding: '10px 12px', textAlign: 'left' }}>Item</th>
                    <th style={{ padding: '10px 12px', textAlign: 'center' }}>Qty</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right' }}>Price</th>
                    <th style={{ padding: '10px 12px', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {billModal.items?.map((item, i) => (
                    <tr key={i}>
                      <td style={{ padding: '10px 12px' }}>{i + 1}</td>
                      <td style={{ padding: '10px 12px' }}>{item.name}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'center' }}>{item.quantity} {item.unit || 'pcs'}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>Rs {formatCurrency(item.price)}</td>
                      <td style={{ padding: '10px 12px', textAlign: 'right' }}>Rs {formatCurrency(item.price * item.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '1.2rem', fontWeight: 'bold', marginTop: 16 }}>
              <div>
                Grand Total: <span style={{ color: '#2a9d8f' }}>Rs {formatCurrency(billModal.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

export default Bills
