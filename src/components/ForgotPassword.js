import React, { useState } from 'react';
import { Input, Button, Card, Typography, message, Divider } from 'antd';
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';

const { Title, Text } = Typography;

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRecovery = () => {
    if (!email) {
      return message.error("Please enter your email address");
    }

    // Simple regex for email validation
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return message.error("Please enter a valid email address");
    }

    setLoading(true);
    // Mocking an API call delay
    setTimeout(() => {
      message.success("Recovery email sent! Please check your inbox.");
      setLoading(false);
      navigate("/login");
    }, 1500);
  };

  return (
    <div className="mainWindow">
      <Card className="tradeBox" style={{ width: '400px', padding: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Title level={3} style={{ color: 'white', marginBottom: '5px' }}>Reset Password</Title>
          <Text style={{ color: '#51586f' }}>Enter your email to receive recovery instructions</Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Email Address</Text>
            <Input 
              size="large"
              placeholder="Enter your email" 
              prefix={<MailOutlined style={{ color: '#5981F3' }} />} 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <Button 
            type="primary" 
            size="large" 
            block 
            loading={loading}
            onClick={handleRecovery}
            style={{ backgroundColor: '#5981F3', borderColor: '#5981F3', marginTop: '10px', height: '50px', borderRadius: '10px' }}
          >
            Send Recovery Email
          </Button>
        </div>

        <Divider style={{ borderColor: '#21273a', margin: '25px 0' }} />
        
        <div style={{ textAlign: 'center' }}>
          <Link to="/login" style={{ color: '#5F6783', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <ArrowLeftOutlined /> Back to Login
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default ForgotPassword;