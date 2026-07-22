import { Button, Col, Form, Input, Row, Typography } from 'antd'
import { useState } from 'react'
import { MailOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons'
import { api } from '@/config/api'

const { Title, Paragraph } = Typography
const { Item } = Form
const { TextArea } = Input

const Contact = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [form] = Form.useForm()

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      setIsProcessing(true)
      await api.post('/contact', {
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
      })
      window.toastify('Message sent successfully!', 'success')
      form.resetFields()
    } catch (err) {
      window.toastify(err?.error || 'Failed to send message', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className="container py-5">
      <Title level={2} className="text-center text-primary mb-4">Contact Us</Title>
      <Row gutter={[32, 32]}>
        <Col xs={24} md={12}>
          <div className="p-4 border rounded-3 mb-3">
            <Title level={4}><MailOutlined /> Email</Title>
            <Paragraph>m.umar.work.pk@gmail.com</Paragraph>
          </div>
          <div className="p-4 border rounded-3 mb-3">
            <Title level={4}><PhoneOutlined /> Phone</Title>
            <Paragraph>+92 (329) 025-5056</Paragraph>
            <Paragraph>+92 (324) 960-4956</Paragraph>
            <Paragraph>+92 (305) 663-3525</Paragraph>
          </div>
          <div className="p-4 border rounded-3">
            <Title level={4}><EnvironmentOutlined /> Address</Title>
            <Paragraph>203 RB Manawala, Faisalabad, Punjab, Pakistan</Paragraph>
          </div>
        </Col>
        <Col xs={24} md={12}>
          <div className="p-4 border rounded-3">
            <Title level={4}>Send us a Message</Title>
            <Form form={form} layout="vertical">
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Item label="Name" name="name" rules={[{ required: true, message: 'Name is required' }]}>
                    <Input size="large" placeholder="Your name" />
                  </Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Item label="Email" name="email" rules={[{ required: true, message: 'Email is required' }, { type: 'email', message: 'Invalid email' }]}>
                    <Input size="large" placeholder="Your email" />
                  </Item>
                </Col>
              </Row>
              <Item label="Subject" name="subject" rules={[{ required: true, message: 'Subject is required' }]}>
                <Input size="large" placeholder="Subject" />
              </Item>
              <Item label="Message" name="message" rules={[{ required: true, message: 'Message is required' }]}>
                <TextArea rows={4} size="large" placeholder="Your message" />
              </Item>
              <Button type="primary" size="large" htmlType="submit" loading={isProcessing} onClick={handleSubmit}>
                Send Message
              </Button>
            </Form>
          </div>
        </Col>
      </Row>
    </main>
  )
}

export default Contact
