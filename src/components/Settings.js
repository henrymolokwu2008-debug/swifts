import React from 'react';
import { Card, Switch, Typography, Space, Divider, Select, Avatar, Button } from 'antd';
import { 
  SunOutlined, 
  MoonOutlined, 
  GlobalOutlined, 
  UserOutlined, 
  LogoutOutlined, 
  TranslationOutlined,
  LockOutlined,
  AppstoreOutlined,
  QuestionCircleOutlined,
  TeamOutlined,
  InfoCircleOutlined,
  RightOutlined,
  WalletOutlined,
  SafetyOutlined
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import logo from '../swift-logo.svg';

const { Title, Text } = Typography;

function Settings({ theme, setTheme, network, setNetwork, address, setAddress, setProvider }) {
  const { t, i18n } = useTranslation();

  const toggleTheme = (checked) => {
    setTheme(checked ? 'dark' : 'light');
  };

  const handleLogout = () => {
    setAddress(null);
    setProvider(null);
  };

  const SettingItem = ({ icon, label, children, onClick }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
      <Space size="middle">
        {icon && React.cloneElement(icon, { style: { color: '#5981F3', fontSize: '18px' } })}
        <Text style={{ fontSize: '14px' }}>{label}</Text>
      </Space>
      {children || <RightOutlined style={{ color: '#51586f', fontSize: '12px' }} />}
    </div>
  );

  const SectionHeader = ({ title }) => (
    <Text strong style={{ color: '#5F6783', fontSize: '12px', textTransform: 'uppercase', display: 'block', marginTop: '10px', marginBottom: '10px' }}>
      {title}
    </Text>
  );

  return (
    <div className="mainWindow">
      <div className="settingsHero">
        <img src={logo} alt="Swift" className="settingsHeroLogo" />
        <div className="settingsHeroText">
          <Title level={2} style={{ margin: 0 }}>{t('settings')}</Title>
          <Text style={{ color: '#9aa4c3' }}>Customize your experience and manage your account</Text>
        </div>
      </div>
      <Card className="settingsCard" style={{ width: '520px', padding: '18px', maxHeight: '82vh', overflowY: 'auto' }}>

        {/* Manage Account */}
        <SectionHeader title="Manage Account" />
        {address ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
            <Space size="middle">
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#5981F3' }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <Text style={{ fontSize: '14px' }}>{t('connected_wallet')}</Text>
                <Text style={{ color: '#51586f', fontSize: '12px' }}>{address.slice(0, 6)}...{address.slice(38)}</Text>
              </div>
            </Space>
            <Button type="link" danger icon={<LogoutOutlined />} onClick={handleLogout}>{t('disconnect')}</Button>
          </div>
        ) : (
          <Text style={{ color: '#51586f', fontSize: '14px', display: 'block', marginBottom: '15px' }}>No wallet connected</Text>
        )}
        <SettingItem icon={<WalletOutlined />} label="Security Recovery Phrase" />

        <Divider style={{ margin: '15px 0', borderColor: '#21273a' }} />

        {/* Preferences */}
        <SectionHeader title={t('preferences')} />
        <SettingItem icon={theme === 'dark' ? <MoonOutlined /> : <SunOutlined />} label={t('display_theme')}>
          <Switch 
            checked={theme === 'dark'} 
            onChange={toggleTheme}
            checkedChildren="Dark"
            unCheckedChildren="Light"
          />
        </SettingItem>
        <SettingItem icon={<GlobalOutlined />} label={t('default_network')}>
          <Select
            value={network}
            onChange={(val) => setNetwork(val)}
            style={{ width: '130px' }}
            dropdownStyle={{ backgroundColor: theme === 'dark' ? '#0e111b' : '#fff' }}
            options={[
              { value: 'Ethereum', label: 'Ethereum' },
              { value: 'Polygon', label: 'Polygon' },
              { value: 'Arbitrum', label: 'Arbitrum' },
            ]}
          />
        </SettingItem>
        <SettingItem icon={<TranslationOutlined />} label={t('app_language')}>
          <Select
            value={i18n.language.split('-')[0]} 
            onChange={(val) => i18n.changeLanguage(val)}
            style={{ width: '130px' }}
            dropdownStyle={{ backgroundColor: theme === 'dark' ? '#0e111b' : '#fff' }}
            options={[
              { value: 'en', label: 'English' },
              { value: 'es', label: 'Español' },
            ]}
          />
        </SettingItem>

        <Divider style={{ margin: '15px 0', borderColor: '#21273a' }} />

        {/* Security and Privacy */}
        <SectionHeader title="Security and Privacy" />
        <SettingItem icon={<LockOutlined />} label="Privacy Mode" />
        <SettingItem icon={<SafetyOutlined />} label="Advanced Security Settings" />

        <Divider style={{ margin: '15px 0', borderColor: '#21273a' }} />

        {/* Connected Apps */}
        <SectionHeader title="Connected Apps" />
        <SettingItem icon={<AppstoreOutlined />} label="Authorized Applications" />

        <Divider style={{ margin: '15px 0', borderColor: '#21273a' }} />

        {/* Help and Support */}
        <SectionHeader title="Help and Support" />
        <SettingItem icon={<QuestionCircleOutlined />} label="Help Center" />
        <SettingItem icon={<InfoCircleOutlined />} label="Terms of Service" />

        <Divider style={{ margin: '15px 0', borderColor: '#21273a' }} />

        {/* Invite your Friends */}
        <SectionHeader title="Invite your Friends" />
        <SettingItem icon={<TeamOutlined />} label="Referral Program" />

        <Divider style={{ margin: '15px 0', borderColor: '#21273a' }} />

        {/* About */}
        <SectionHeader title="About" />
        <SettingItem icon={<InfoCircleOutlined />} label="App Version 1.0.4" children={<Text style={{ color: '#51586f', fontSize: '12px' }}>Latest</Text>} />
        
        <div style={{ color: '#51586f', fontSize: '11px', textAlign: 'center', width: '100%', marginTop: '20px' }}>
          © 2024 Swift
        </div>
      </Card>
    </div>
  );
}

export default Settings;