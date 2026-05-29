import React, { useState } from 'react';
import { Input, Button, Card, Typography, message, Divider } from 'antd';
import { LockOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex } from '@noble/hashes/utils';

const { Title, Text } = Typography;

function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleReset = () => {
    if (!password || !confirmPassword) {
      return message.error("Please fill in all fields");
    }

    if (password !== confirmPassword) {
      return message.error("Passwords do not match");
    }

    setLoading(true);
    // Mocking an API call delay
    setTimeout(() => {
      // Update saved profile with new hashed password
      const profile = JSON.parse(localStorage.getItem('swift_profile') || '{}');
      if (profile.email) {
        profile.password = bytesToHex(sha256(password));
        localStorage.setItem('swift_profile', JSON.stringify(profile));
      }

      message.success("Password updated successfully! Please login with your new credentials.");
      setLoading(false);
      navigate("/login");
    }, 1500);
  };

  return (
    <div className="mainWindow">
      <Card className="tradeBox" style={{ width: '400px', padding: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Title level={3} style={{ color: 'white', marginBottom: '5px' }}>Reset Password</Title>
          <Text style={{ color: '#51586f' }}>Create a new strong password for your account</Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>New Password</Text>
            <Input.Password 
              size="large"
              placeholder="Enter new password" 
              prefix={<LockOutlined style={{ color: '#5981F3' }} />} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Confirm Password</Text>
            <Input.Password 
              size="large"
              placeholder="Confirm new password" 
              prefix={<LockOutlined style={{ color: '#5981F3' }} />} 
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <Button 
            type="primary" 
            size="large" 
            block 
            loading={loading}
            onClick={handleReset}
            style={{ backgroundColor: '#5981F3', borderColor: '#5981F3', marginTop: '10px', height: '50px', borderRadius: '10px' }}
          >
            Update Password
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

export default ResetPassword;