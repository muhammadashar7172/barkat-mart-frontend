import { useAuth } from '@/context/Auth'
import { useCart } from '@/context/Cart'
import { Badge, Button, Space } from 'antd'
import { ShoppingCartOutlined, UserOutlined, OrderedListOutlined } from '@ant-design/icons'
import { Link, useNavigate } from 'react-router-dom'

const Navbar = () => {
  const { isAuth, userRole, handleLogout } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()

  return (
    <nav className="navbar navbar-expand-lg bg-primary navbar-dark">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">Barkat Mart</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><Link className="nav-link" to="/">Home</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/shop">Shop</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/about">About</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/contact">Contact</Link></li>
          </ul>
          <Space>
            <Badge count={cartCount} showZero={false} offset={[-5, 5]}>
              <Button type="default" icon={<ShoppingCartOutlined />} size="large" onClick={() => navigate('/cart')}>
                Cart
              </Button>
            </Badge>
            {isAuth ? (
              <>
                {userRole === 'admin' ? (
                  <Button icon={<UserOutlined />} size="large" onClick={() => navigate('/dashboard')}>
                    Dashboard
                  </Button>
                ) : (
                  <Button icon={<OrderedListOutlined />} size="large" onClick={() => navigate('/orders')}>
                    My Orders
                  </Button>
                )}
                <Button type="primary" danger size="large" onClick={handleLogout}>Logout</Button>
              </>
            ) : (
              <>
                <Button type="primary" className="bg-success" size="large" onClick={() => navigate('/auth/login')}>Login</Button>
                <Button type="primary" danger size="large" onClick={() => navigate('/auth/register')}>Register</Button>
              </>
            )}
          </Space>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
