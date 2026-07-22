import { useState, useEffect } from 'react'
import { api } from '@/config/api'
import { formatCurrency } from '@/utils/format'
import { Card, Col, Row, Statistic, Typography, Alert } from 'antd'
import {
  ShoppingOutlined, ShoppingCartOutlined, UserOutlined,
  AppstoreOutlined, DollarOutlined, WarningOutlined,
  FileTextOutlined, RiseOutlined,
} from '@ant-design/icons'

const { Title } = Typography

const DashboardHome = () => {
  const [stats, setStats] = useState({
    products: 0, orders: 0, users: 0, categories: 0,
    totalRevenue: 0, pendingOrders: 0, deliveredOrders: 0,
    lowStockItems: 0, totalSales: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [products, orders, users, categories] = await Promise.all([
          api.get('/products'),
          api.get('/orders'),
          api.get('/users'),
          api.get('/categories'),
        ])

        const pendingOrders = orders.filter(o => o.status === 'pending').length
        const deliveredOrders = orders.filter(o => o.status === 'delivered').length
        const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + (o.total || 0), 0)
        const lowStock = products.filter(p => (p.stock ?? 0) <= 5).length

        setStats({
          products: products.length,
          orders: orders.length,
          users: users.length,
          categories: categories.length,
          totalRevenue,
          pendingOrders,
          deliveredOrders,
          lowStockItems: lowStock,
          totalSales: orders.length,
        })
      } catch {
        // ignore
      }
    }
    fetchStats()
  }, [])

  return (
    <>
      <Title level={3}>Dashboard</Title>

      {stats.lowStockItems > 0 && (
        <Alert
          message={`${stats.lowStockItems} product(s) have low stock (<=5 items). Go to Stock management.`}
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          className="mb-3"
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Products" value={stats.products} prefix={<ShoppingOutlined />} valueStyle={{ color: '#1d3557' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Total Orders" value={stats.orders} prefix={<ShoppingCartOutlined />} valueStyle={{ color: '#2a9d8f' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Pending Orders" value={stats.pendingOrders} prefix={<ShoppingCartOutlined />} valueStyle={{ color: '#e76f51' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Delivered Orders" value={stats.deliveredOrders} prefix={<RiseOutlined />} valueStyle={{ color: '#2a9d8f' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Total Revenue" value={`Rs ${formatCurrency(stats.totalRevenue)}`} prefix={<DollarOutlined />} valueStyle={{ color: '#2a9d8f' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Low Stock Items" value={stats.lowStockItems} prefix={<WarningOutlined />} valueStyle={{ color: stats.lowStockItems > 0 ? '#e76f51' : '#2a9d8f' }} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Users" value={stats.users} prefix={<UserOutlined />} /></Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card><Statistic title="Categories" value={stats.categories} prefix={<AppstoreOutlined />} valueStyle={{ color: '#e9c46a' }} /></Card>
        </Col>
      </Row>
    </>
  )
}

export default DashboardHome
