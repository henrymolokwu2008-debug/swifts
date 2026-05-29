import React, { useState } from 'react';
import { Input, Button, Card, Typography, message, Divider, DatePicker, Space } from 'antd';
import { LockOutlined, MailOutlined, PhoneOutlined, UserOutlined, GoogleOutlined, AppleFilled, WalletOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex } from '@noble/hashes/utils';

const { Title, Text } = Typography;

function SignUp({ connectWallet }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = () => {
    if (!username || !email || !password || !confirmPassword) {
      return message.error("Please fill in all required fields");
    }

    if (password !== confirmPassword) {
      return message.error("Passwords do not match");
    }

    setLoading(true);
    // Mocking a sign up delay
    setTimeout(() => {
      // store basic profile in localStorage for demo
      const profile = { 
        username, 
        bio, 
        dateOfBirth: dateOfBirth ? dateOfBirth.format('YYYY-MM-DD') : null, 
        email,
        password: bytesToHex(sha256(password)) // Hash password for secure storage
      };
      try { localStorage.setItem('swift_profile', JSON.stringify(profile)); } catch(e) {}
      message.success("Account created successfully!");
      setLoading(false);
      navigate("/login");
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
        message.success("Signed up with Google!");
        navigate("/");
      } else {
        message.error("Registration via Google failed");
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
      
      // Send id_token to backend for verification
      // const backendRes = await fetch('/api/verify-apple', {
      //   method: 'POST',
      //   body: JSON.stringify({ id_token: response.authorization.id_token })
      // });

      const profile = { 
        username: response.user?.name ? `${response.user.name.firstName} ${response.user.name.lastName}` : "Apple User", 
        email: response.user?.email, 
        isSocial: true 
      };
      localStorage.setItem('swift_profile', JSON.stringify(profile));
      message.success("Signed up with Apple!");
      navigate("/");
    } catch (err) {
      if (err.error !== "user_cancelled_authorize") {
        message.error("Apple sign up failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mainWindow">
      <Card className="tradeBox" style={{ width: '400px', padding: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Title level={3} style={{ color: 'white', marginBottom: '5px' }}>Create Account</Title>
          <Text style={{ color: '#51586f' }}>Join us to manage your digital assets</Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Username</Text>
            <Input
              size="large"
              placeholder="Choose a username"
              prefix={<UserOutlined style={{ color: '#5981F3' }} />}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Bio (optional)</Text>
            <Input.TextArea rows={3} placeholder="Short bio" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>

          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Date of Birth (optional)</Text>
            <DatePicker style={{ width: '100%' }} value={dateOfBirth} onChange={(d) => setDateOfBirth(d)} />
          </div>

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

          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Phone Number</Text>
            <Input 
              size="large"
              placeholder="Enter phone number" 
              prefix={<PhoneOutlined style={{ color: '#5981F3' }} />} 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Password</Text>
            <Input.Password 
              size="large"
              placeholder="Create password" 
              prefix={<LockOutlined style={{ color: '#5981F3' }} />} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div>
            <Text style={{ color: '#5F6783', display: 'block', marginBottom: '8px' }}>Confirm Password</Text>
            <Input.Password 
              size="large"
              placeholder="Confirm your password" 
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
            onClick={handleSignUp}
            style={{ backgroundColor: '#5981F3', borderColor: '#5981F3', marginTop: '10px', height: '50px', borderRadius: '10px' }}
          >
            Sign Up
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
                theme="outline"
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

        <Divider style={{ borderColor: '#21273a', margin: '25px 0' }} />
        
        <div style={{ textAlign: 'center' }}>
          <Text style={{ color: '#51586f' }}>Already have an account? </Text>
          <Link to="/login" style={{ color: '#5981F3', fontWeight: 'bold' }}>Login</Link>
        </div>
      </Card>
    </div>
  );
}

export default SignUp;