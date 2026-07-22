import { useState, useEffect } from 'react'
import { api } from '@/config/api'
import { Card, Col, Row, Typography, Spin } from 'antd'
import { ShoppingOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { formatCurrency } from '@/utils/format'

const { Title, Paragraph } = Typography
const { Meta } = Card

const categories = [
  { name: 'Groceries', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop', slug: 'groceries' },
  { name: 'Household', img: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=200&h=200&fit=crop', slug: 'household' },
  { name: 'Electronics', img: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=200&h=200&fit=crop', slug: 'electronics' },
  { name: 'Clothing', img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop', slug: 'clothing' },
  { name: 'Stationery', img: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=200&h=200&fit=crop', slug: 'stationery' },
  { name: 'Health', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=200&h=200&fit=crop', slug: 'health' },
]

const Home = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/products')
      .then(data => setProducts(data.slice(0, 8)))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="hero-section" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&h=900&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="container text-center text-white py-5">
          <h1 style={{ fontSize: '3rem', fontWeight: 700, color: '#fff' }}>Welcome to Barkat Mart</h1>
          <p style={{ color: '#a8dadc', fontSize: '1.2rem' }}>
            Your one-stop shop for quality groceries and everyday essentials at affordable prices.
          </p>
          <button className="btn btn-light btn-lg mt-3" onClick={() => navigate('/shop')}>
            <ShoppingOutlined /> Start Shopping
          </button>
        </div>
      </section>

      <section className="container py-5">
        <Title level={2} className="text-center mb-4 text-primary">Shop by Category</Title>
        <Row gutter={[16, 16]} justify="center">
          {categories.map(cat => (
            <Col xs={12} sm={8} md={4} key={cat.slug}>
              <div className="category-card p-4 border rounded-3" onClick={() => navigate(`/shop?category=${cat.slug}`)}>
                <img src={cat.img} alt={cat.name} className="category-img" />
                <h5>{cat.name}</h5>
              </div>
            </Col>
          ))}
        </Row>
      </section>

      <section className="container py-5">
        <Title level={2} className="text-center mb-4 text-primary">Featured Products</Title>
        {loading ? (
          <div className="text-center py-5"><Spin size="large" /></div>
        ) : products.length === 0 ? (
          <Paragraph className="text-center">No products yet. Check back soon!</Paragraph>
        ) : (
          <Row gutter={[16, 16]}>
            {products.map(product => (
              <Col xs={24} sm={12} md={6} key={product._id}>
                <div className="product-card" onClick={() => navigate(`/shop/${product._id}`)}>
                  <Card
                    hoverable
                    cover={
                      <img alt={product.name} src={product.images?.[0] || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&h=220&fit=crop'} />
                    }
                  >
                    <Meta title={product.name} description={`Rs ${formatCurrency(product.price)} / ${product.unit || 'pcs'}`} />
                  </Card>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </section>
    </>
  )
}

export default Home
