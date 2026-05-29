import React, { useState } from 'react';
import { Input, Button, Card, Typography, message, Divider, Space } from 'antd';
import { UserOutlined, LockOutlined, GoogleOutlined, AppleFilled, WalletOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex } from '@noble/hashes/utils';

const { Title, Text } = Typography;

function Login({ connectWallet }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!identifier || !password) {
      return message.error("Please enter your credentials");
    }

    setLoading(true);
    setTimeout(() => {
      try {
        const storedProfile = JSON.parse(localStorage.getItem('swift_profile'));
        const hashedInput = bytesToHex(sha256(password));

        if (storedProfile && (storedProfile.email === identifier || storedProfile.phone === identifier) && storedProfile.password === hashedInput) {
          message.success("Logged in successfully!");
          setLoading(false);
          navigate("/");
        } else {
          message.error("Invalid email/phone or password");
          setLoading(false);
        }
      } catch (e) {
        message.error("Login failed. Please try again.");
        setLoading(false);
      }
    }, 1500);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const idToken = credentialResponse.credential;
    
    try {
      const response = await fetch('http://localhost:5000/api/v1/auth/google', {
        method: 'POST',
        body: JSON.stringify({ token: idToken }),
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();

      if (data.success) {
        const profile = { 
          username: data.user.name, 
          email: data.user.email, 
          img: data.user.picture,
          isSocial: true 
        };
        localStorage.setItem('swift_jwt', data.token);
        localStorage.setItem('swift_profile', JSON.stringify(profile));
        message.success("Logged in with Google!");
        navigate("/");
      } else {
        message.error("Backend verification failed");
      }
    } catch (err) {
      message.error("Error connecting to auth server");
    }
  };

  const appleLogin = async () => {
    if (!window.AppleID) {
      return message.error("Apple SDK not loaded. Ensure you added the script to index.html");
    }

    setLoading(true);
    try {
      window.AppleID.auth.init({
        clientId: 'YOUR_APPLE_SERVICE_ID',
        scope: 'name email',
        redirectURI: window.location.origin,
        usePopup: true,
      });

      const response = await window.AppleID.auth.signIn();
      const profile = { 
        username: response.user?.name ? `${response.user.name.firstName} ${response.user.name.lastName}` : "Apple User", 
        email: response.user?.email, 
        isSocial: true 
      };
      localStorage.setItem('swift_profile', JSON.stringify(profile));
      message.success("Logged in with Apple!");
      navigate("/");
    } catch (err) {
      if (err.error !== "user_cancelled_authorize") {
        message.error("Apple Login Failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mainWindow">
      <Card className="tradeBox" style={{ width: '400px', padding: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Title level={3} style={{ color: 'white', marginBottom: '5px' }}>Welcome Back</Title>
          <Text style={{ color: '#51586f' }}>Login to access your advanced features</Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Email or Phone Number</Text>
            <Input 
              size="large"
              placeholder="Enter email or phone" 
              prefix={<UserOutlined style={{ color: '#5981F3' }} />} 
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text style={{ color: '#5F6783', marginBottom: '8px' }}>Password</Text>
              <Link to="/forgot-password" style={{ fontSize: '12px', color: '#5981F3' }}>Forgot?</Link>
            </div>
            <Input.Password 
              size="large"
              placeholder="Enter password" 
              prefix={<LockOutlined style={{ color: '#5981F3' }} />} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button 
            type="primary" 
            size="large" 
            block 
            loading={loading}
            onClick={handleLogin}
            style={{ backgroundColor: '#5981F3', borderColor: '#5981F3', marginTop: '10px', height: '50px', borderRadius: '10px' }}
          >
            Login
          </Button>

          <Divider style={{ borderColor: '#21273a', margin: '10px 0' }}>
            <Text style={{ color: '#5F6783', fontSize: '12px' }}>Or continue with</Text>
          </Divider>

          <Space direction="vertical" style={{ width: '100%' }} size="small">
            <Button 
              block 
              icon={<WalletOutlined />} 
              onClick={connectWallet} 
              style={{ 
                height: '45px', 
                borderRadius: '10px', 
                backgroundColor: '#f6851b', 
                color: 'white', 
                border: 'none',
                fontWeight: '600'
              }}
            >
              Connect with MetaMask
            </Button>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => message.error("Google Login Failed")}
                useOneTap
                theme="filled_black"
                shape="pill"
              />
            </div>
            <Button 
              block 
              icon={<AppleFilled />} 
              onClick={appleLogin} 
              style={{ 
                height: '45px', 
                borderRadius: '10px', 
                backgroundColor: '#000', 
                color: '#fff', 
                border: 'none',
                fontWeight: '500'
              }}
            >
              Continue with Apple
            </Button>
          </Space>
        </div>

        <Divider style={{ borderColor: '#21273a', margin: '20px 0' }} />
        
        <div style={{ textAlign: 'center' }}>
          <Text style={{ color: '#51586f' }}>Don't have an account? </Text>
          <Link to="/signup" style={{ color: '#5981F3', fontWeight: 'bold' }}>Sign Up</Link>
        </div>
      </Card>
    </div>
  );
}

export default Login;