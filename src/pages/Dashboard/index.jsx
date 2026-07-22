import { useState, useEffect } from 'react'
import { Route, Routes, Link, useLocation, useNavigate } from "react-router-dom"
import { Layout, Menu, Avatar, Dropdown, Badge, Space, Typography } from "antd"
import {
  DashboardOutlined, ShoppingOutlined, ShoppingCartOutlined,
  AppstoreOutlined, LogoutOutlined, ShopOutlined,
  DollarOutlined, FileTextOutlined, StockOutlined, TeamOutlined,
  BellOutlined, MenuFoldOutlined, MenuUnfoldOutlined, CloseOutlined,
  MailOutlined,
} from "@ant-design/icons"
import Home from "./Home"
import Products from "./Products"
import Orders from "./Orders"
import Categories from "./Categories"
import Sales from "./Sales"
import Bills from "./Bills"
import Stock from "./Stock"
import Users from "./Users"
import Messages from "./Messages"
import NoPage from "@/components/Misc/NoPage"
import { useAuth } from "@/context/Auth"

const { Sider, Content, Header } = Layout
const { Text } = Typography

const SIDER_WIDTH = 230
const SIDER_COLLAPSED = 72

const Dashboard = () => {
  const { handleLogout, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 992
      setIsMobile(mobile)
      if (mobile) setCollapsed(true)
      else setCollapsed(false)
    }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  const selectedKey = "/" + location.pathname.split("/").slice(1, 3).join("/")

  const menuItems = [
    { key: "/dashboard", icon: <DashboardOutlined />, label: <Link to="/dashboard">Dashboard</Link> },
    { key: "/dashboard/products", icon: <ShoppingOutlined />, label: <Link to="/dashboard/products">Products</Link> },
    { key: "/dashboard/stock", icon: <StockOutlined />, label: <Link to="/dashboard/stock">Stock</Link> },
    { key: "/dashboard/orders", icon: <ShoppingCartOutlined />, label: <Link to="/dashboard/orders">Orders</Link> },
    { key: "/dashboard/sales", icon: <DollarOutlined />, label: <Link to="/dashboard/sales">Sales Records</Link> },
    { key: "/dashboard/bills", icon: <FileTextOutlined />, label: <Link to="/dashboard/bills">Bill Records</Link> },
    { key: "/dashboard/categories", icon: <AppstoreOutlined />, label: <Link to="/dashboard/categories">Categories</Link> },
    { key: "/dashboard/users", icon: <TeamOutlined />, label: <Link to="/dashboard/users">Users</Link> },
    { key: "/dashboard/messages", icon: <MailOutlined />, label: <Link to="/dashboard/messages">Messages</Link> },
    { type: "divider" },
    { key: "/", icon: <ShopOutlined />, label: <Link to="/">View Store</Link> },
    { key: "logout", icon: <LogoutOutlined />, label: <span onClick={handleLogout}>Logout</span> },
  ]

  const userMenuItems = [
    { key: 'store', icon: <ShopOutlined />, label: 'View Store', onClick: () => navigate('/') },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', onClick: handleLogout },
  ]

  const currentLabel = menuItems.find(m => m.key === selectedKey)?.label?.props?.children || 'Dashboard'

  const renderSidebar = (isDrawer = false) => (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        padding: isDrawer ? '18px 20px' : (collapsed ? '18px 0' : '18px 12px 18px 16px'),
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed && !isDrawer ? 'center' : 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        minHeight: 60,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            minWidth: 32,
            height: 32,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #2a9d8f, #457b9d)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 13,
            fontWeight: 700,
            color: '#fff',
            flexShrink: 0,
          }}>
            BM
          </div>
          {(!collapsed || isDrawer) && (
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap' }}>
              Barkat Mart
            </span>
          )}
        </div>
        {(!collapsed || isDrawer) && (
          <div
            onClick={() => isMobile ? setDrawerOpen(false) : setCollapsed(true)}
            style={{
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255,255,255,0.4)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.4)' }}
          >
            <CloseOutlined style={{ fontSize: 14 }} />
          </div>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto', marginTop: 6 }}>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ background: 'transparent', borderRight: 'none' }}
        />
      </div>

      {(!collapsed || isDrawer) && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <Avatar
            size={30}
            style={{
              background: 'linear-gradient(135deg, #2a9d8f, #457b9d)',
              fontWeight: 600,
              fontSize: 13,
              flexShrink: 0,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </Avatar>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>
              {user?.name || 'Admin'}
            </div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
              {user?.role || 'admin'}
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {!isMobile ? (
        <Sider
          collapsed={collapsed}
          width={SIDER_WIDTH}
          collapsedWidth={SIDER_COLLAPSED}
          trigger={null}
          style={{
            overflow: 'hidden',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 100,
            background: 'linear-gradient(180deg, #0f1b2d 0%, #1d3557 100%)',
            boxShadow: '2px 0 12px rgba(0,0,0,0.15)',
          }}
          theme="dark"
        >
          {renderSidebar()}
        </Sider>
      ) : (
        <>
          {drawerOpen && (
            <div
              onClick={() => setDrawerOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.45)',
                zIndex: 1000,
                transition: 'opacity 0.3s',
              }}
            />
          )}
          <div style={{
            position: 'fixed',
            left: drawerOpen ? 0 : -260,
            top: 0,
            bottom: 0,
            width: 250,
            zIndex: 1001,
            background: 'linear-gradient(180deg, #0f1b2d 0%, #1d3557 100%)',
            boxShadow: drawerOpen ? '4px 0 20px rgba(0,0,0,0.3)' : 'none',
            transition: 'left 0.25s ease',
            overflow: 'hidden',
          }}>
            {renderSidebar(true)}
          </div>
        </>
      )}

      <Layout style={{ marginLeft: isMobile ? 0 : (collapsed ? SIDER_COLLAPSED : SIDER_WIDTH), transition: 'margin-left 0.2s ease' }}>
        <Header style={{
          padding: '0 20px',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          position: 'sticky',
          top: 0,
          zIndex: 99,
          height: 54,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              onClick={() => isMobile ? setDrawerOpen(!drawerOpen) : setCollapsed(!collapsed)}
              style={{
                fontSize: 16,
                cursor: 'pointer',
                padding: '6px 8px',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#555',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f0f0f0'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {isMobile ? <MenuUnfoldOutlined /> : (collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />)}
            </div>
            <Text strong style={{ fontSize: 15, color: '#1d3557' }}>
              {currentLabel}
            </Text>
          </div>

          <Space size={14} align="center">
            <Badge count={0} size="small">
              <BellOutlined style={{ fontSize: 17, cursor: 'pointer', color: '#888' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                padding: '4px 10px',
                borderRadius: 24,
                transition: 'background 0.2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#f5f5f5'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Avatar
                  size={28}
                  style={{
                    background: 'linear-gradient(135deg, #2a9d8f, #457b9d)',
                    fontWeight: 600,
                    fontSize: 12,
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </Avatar>
                {!isMobile && (
                  <Text strong style={{ fontSize: 13, color: '#444' }}>{user?.name || 'Admin'}</Text>
                )}
              </div>
            </Dropdown>
          </Space>
        </Header>

        <Content style={{ margin: isMobile ? 12 : 20, minHeight: 'calc(100vh - 94px)' }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/stock" element={<Stock />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/users" element={<Users />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="*" element={<NoPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  )
}

export default Dashboard
