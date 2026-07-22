import { useState } from 'react'
import { useAuth } from '@/context/Auth'
import { useCart } from '@/context/Cart'
import { api } from '@/config/api'
import { Button, Col, Divider, Form, Input, Row, Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import { formatCurrency } from '@/utils/format'

const { Title, Text } = Typography
const { Item } = Form

const Checkout = () => {
  const { user } = useAuth()
  const { cart, cartTotal, cartCount, clearCart } = useCart()
  const [state, setState] = useState({ fullName: user?.name || '', phone: '', address: '', city: '', zip: '' })
  const [isProcessing, setIsProcessing] = useState(false)
  const navigate = useNavigate()

  if (!user) {
    navigate('/auth/login')
    return null
  }

  if (cart.length === 0) {
    navigate('/cart')
    return null
  }

  const handleChange = (e) => {
    setState({ ...state, [e.target.name]: e.target.value })
  }

  const handlePlaceOrder = async () => {
    const { fullName, phone, address, city, zip } = state
    if (!fullName || !phone || !address || !city) {
      window.toastify('Please fill in all required fields', 'error')
      return
    }

    setIsProcessing(true)
    try {
      const items = cart.map(item => ({
        productId: item._id || item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        unit: item.unit,
        images: item.images
      }))

      await api.post('/orders', {
        items,
        total: cartTotal,
        address: `${fullName}, ${address}, ${city} ${zip}`,
        phone
      })
      clearCart()
      window.toastify('Order placed successfully!', 'success')
      navigate('/orders')
    } catch {
      window.toastify('Failed to place order. Please try again.', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className="container py-5">
      <Title level={2}>Checkout</Title>
      <Row gutter={[32, 32]}>
        <Col xs={24} lg={14}>
          <div className="p-4 border rounded-3">
            <Title level={4}>Shipping Information</Title>
            <Form layout="vertical">
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Item label="Full Name" required>
                    <Input name="fullName" size="large" placeholder="John Doe" defaultValue={user?.name || ''} onChange={handleChange} />
                  </Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Item label="Phone" required>
                    <Input name="phone" size="large" placeholder="+1 234 567 8900" onChange={handleChange} />
                  </Item>
                </Col>
              </Row>
              <Item label="Address" required>
                <Input name="address" size="large" placeholder="123 Main St" onChange={handleChange} />
              </Item>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Item label="City" required>
                    <Input name="city" size="large" placeholder="New York" onChange={handleChange} />
                  </Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Item label="ZIP Code">
                    <Input name="zip" size="large" placeholder="10001" onChange={handleChange} />
                  </Item>
                </Col>
              </Row>
            </Form>
          </div>
        </Col>
        <Col xs={24} lg={10}>
          <div className="p-4 border rounded-3">
            <Title level={4}>Order Summary</Title>
            <Divider />
            {cart.map(item => (
              <Row justify="space-between" key={item.id} className="mb-2">
                <Text>{item.name} x{item.quantity} {item.unit || 'pcs'}</Text>
                <Text>Rs {formatCurrency(item.price * item.quantity)}</Text>
              </Row>
            ))}
            <Divider />
            <Row justify="space-between" className="mb-3">
              <Text strong>Total ({cartCount} items)</Text>
              <Text strong style={{ fontSize: '1.1rem', color: '#2a9d8f' }}>Rs {formatCurrency(cartTotal)}</Text>
            </Row>
            <Button type="primary" size="large" block loading={isProcessing} onClick={handlePlaceOrder}>
              Place Order
            </Button>
          </div>
        </Col>
      </Row>
    </main>
  )
}

export default Checkout
