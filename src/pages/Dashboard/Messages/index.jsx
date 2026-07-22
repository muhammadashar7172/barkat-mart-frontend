import { useState, useEffect } from 'react'
import { api } from '@/config/api'
import { Button, Card, Modal, Popconfirm, Table, Tag, Typography, Space } from 'antd'
import { DeleteOutlined, EyeOutlined, MailOutlined } from '@ant-design/icons'
import { formatDate } from '@/utils/format'

const { Title, Text, Paragraph } = Typography

const Messages = () => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [detailModal, setDetailModal] = useState(null)

  const fetchMessages = async () => {
    try {
      const data = await api.get('/contact')
      setMessages(data)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchMessages() }, [])

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/contact/${id}/read`)
      setMessages(prev => prev.map(m => m._id === id ? { ...m, read: true } : m))
      window.toastify('Marked as read', 'success')
    } catch {
      window.toastify('Failed to update', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/contact/${id}`)
      setMessages(prev => prev.filter(m => m._id !== id))
      window.toastify('Message deleted', 'success')
    } catch {
      window.toastify('Failed to delete', 'error')
    }
  }

  const unreadCount = messages.filter(m => !m.read).length

  const columns = [
    {
      title: 'Status', key: 'status', width: 60,
      render: (_, r) => r.read
        ? <MailOutlined style={{ color: '#ccc' }} />
        : <MailOutlined style={{ color: '#2a9d8f', fontWeight: 700 }} />,
    },
    { title: 'Name', dataIndex: 'name', key: 'name', render: (v, r) => <Text strong={!r.read}>{v}</Text> },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Subject', dataIndex: 'subject', key: 'subject', render: (v) => <Tag>{v}</Tag> },
    { title: 'Date', dataIndex: 'createdAt', key: 'createdAt', render: (v) => formatDate(v) },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => (
        <Space>
          {!record.read && (
            <Button size="small" icon={<MailOutlined />} onClick={() => handleMarkRead(record._id)}>
              Mark Read
            </Button>
          )}
          <Button size="small" icon={<EyeOutlined />} onClick={() => { setDetailModal(record); if (!record.read) handleMarkRead(record._id) }}>
            View
          </Button>
          <Popconfirm title="Delete this message?" onConfirm={() => handleDelete(record._id)}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>Messages</Title>
        {unreadCount > 0 && <Tag color="green">{unreadCount} new</Tag>}
      </div>

      <Card>
        <Table
          dataSource={messages}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Modal
        title={detailModal?.subject || 'Message'}
        open={!!detailModal}
        onCancel={() => setDetailModal(null)}
        footer={null}
        width={Math.min(600, window.innerWidth - 48)}
        style={{ maxWidth: 'calc(100vw - 48px)' }}
      >
        {detailModal && (
          <div>
            <div style={{ marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #f0f0f0' }}>
              <Text strong>From:</Text> {detailModal.name}<br />
              <Text strong>Email:</Text> {detailModal.email}<br />
              <Text strong>Date:</Text> {formatDate(detailModal.createdAt)}
            </div>
            <Paragraph style={{ fontSize: 15, lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {detailModal.message}
            </Paragraph>
          </div>
        )}
      </Modal>
    </>
  )
}

export default Messages
