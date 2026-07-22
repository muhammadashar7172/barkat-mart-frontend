import { useState, useEffect } from 'react'
import { api } from '@/config/api'
import { useAuth } from '@/context/Auth'
import { Table, Tag, Select, Typography, Modal } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { formatDate } from '@/utils/format'

const { Title } = Typography
const { Option } = Select

const Users = () => {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/users')
      .then(data => setUsers(data))
      .catch(() => window.toastify('Failed to load users', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleRoleChange = async (userId, newRole) => {
    if (userId === user._id) {
      Modal.confirm({
        title: 'Change your own role?',
        content: 'You are about to change your own role. If you remove admin, you will lose access to the dashboard.',
        okText: 'Change',
        cancelText: 'Cancel',
        onOk: async () => {
          try {
            await api.put(`/users/${userId}/role`, { role: newRole })
            setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u))
            window.toastify('Role updated', 'success')
          } catch {
            window.toastify('Failed to update role', 'error')
          }
        },
      })
    } else {
      try {
        await api.put(`/users/${userId}/role`, { role: newRole })
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u))
        window.toastify('Role updated', 'success')
      } catch {
        window.toastify('Failed to update role', 'error')
      }
    }
  }

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name) => name || '-',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'}>{role}</Tag>
      ),
    },
    {
      title: 'Joined',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (ts) => formatDate(ts),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Select
          value={record.role}
          size="small"
          style={{ width: 130 }}
          onChange={(val) => handleRoleChange(record._id, val)}
        >
          <Option value="user">User</Option>
          <Option value="admin">Admin</Option>
        </Select>
      ),
    },
  ]

  return (
    <>
      <Title level={3}><UserOutlined /> Users Management</Title>
      <Table
        dataSource={users}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        scroll={{ x: 'max-content' }}
      />
    </>
  )
}

export default Users
