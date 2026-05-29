import React, { useState, useEffect } from 'react'
import logo from "../swift-logo.svg";
import Eth from "../eth.svg"; 
import { NavLink, Link } from "react-router-dom";
import { ethers } from "ethers";
import { 
  HomeOutlined, 
  LineChartOutlined, 
  SwapOutlined, 
  HistoryOutlined, 
  InfoCircleOutlined,
  MailOutlined,
  LoginOutlined,
  UserAddOutlined,
  MenuOutlined,
  LogoutOutlined,
  DownOutlined,
  SettingOutlined
} from "@ant-design/icons";
import { Drawer, Dropdown, Space } from "antd";
import { useTranslation } from "react-i18next";

function Header(props) {
const { address, network, setAddress, setProvider, connectWallet, ensName } = props;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { t } = useTranslation();

  const supportItems = [
    {
      key: 'about',
      label: <Link to="/about">{t('about')}</Link>,
      icon: <InfoCircleOutlined />,
    },
    {
      key: 'contact',
      label: <Link to="/contact">{t('contact')}</Link>,
      icon: <MailOutlined />,
    },
    {
      key: 'settings',
      label: <Link to="/settings">{t('settings')}</Link>,
      icon: <SettingOutlined />,
    },
    {
      key: 'chat',
      label: <Link to="/chat">{t('chat')}</Link>,
      icon: <InfoCircleOutlined />,
    },
  ];

  useEffect(() => {
    if (!window.ethereum) return;
    window.ethereum.on("accountsChanged", (accounts) => {
      setAddress(accounts[0] || null);
      if (accounts[0]) {
        setProvider(new ethers.providers.Web3Provider(window.ethereum));
      } else {
        setProvider(null);
      }
    });
  }, []);

  function disconnectWallet() {
    setAddress(null);
    setProvider(null);
    setIsDrawerOpen(false);
  }

  return (
    <header>
      <div className="leftH">
        <Link to="/">
          <img src={logo} alt="logo" className="logo" />
        </Link>
        <NavLink to="/" className="link desktopNav" end>
          <div className="headerItem">
            <HomeOutlined style={{ marginRight: "5px" }} /> {t('home')}
          </div>
        </NavLink>
        <NavLink to="/charts" className="link desktopNav">
          <div className="headerItem">
            <LineChartOutlined style={{ marginRight: "5px" }} /> {t('markets')}
          </div>
        </NavLink>
        <NavLink to="/swap" className="link desktopNav">
          <div className="headerItem">
            <SwapOutlined style={{ marginRight: "5px" }} /> {t('trade')}
          </div>
        </NavLink>
        <NavLink to="/history" className="link desktopNav">
          <div className="headerItem">
            <HistoryOutlined style={{ marginRight: "5px" }} /> {t('transaction_history')}
          </div>
        </NavLink>
      </div>
      <div className="rightH">
        <Dropdown menu={{ items: supportItems }} placement="bottom" arrow className="desktopNav">
          <div className="headerItem">
            <Space>
              {t('support')}
              <DownOutlined style={{ fontSize: '10px' }} />
            </Space>
          </div>
        </Dropdown>
        <div className="authButtons desktopNav" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: '20px', marginLeft: '10px' }}>
          <NavLink to="/login" className="link">
            <div className="headerItem"><LoginOutlined /> {t('login')}</div>
          </NavLink>
          <NavLink to="/signup" className="link">
            <div className="headerItem"><UserAddOutlined /> {t('signup')}</div>
          </NavLink>
        </div>
        <div className="headerItem">
          <img src={Eth} alt="eth" className="eth" />
          {network}
        </div>
        <Dropdown
          menu={{
            items: [
              {
                key: 'copy',
                label: (
                  <div onClick={() => { if (address) navigator.clipboard.writeText(address); }}>
                    {t('copy_address')}
                  </div>
                ),
              },
              {
                key: 'disconnect',
                label: (
                  <div onClick={() => { setAddress(null); setProvider(null); }}>{t('disconnect_wallet')}</div>
                ),
              },
            ],
          }}
        >
          <div className="connectButton" onClick={() => { if (!address) connectWallet(); }}>
            {address ? (ensName || `${address.slice(0,4)}...${address.slice(38)}`) : t('connect_wallet')}
          </div>
        </Dropdown>
        <MenuOutlined className="hamburger" onClick={() => setIsDrawerOpen(true)} />
      </div>

      <Drawer
        title={t('navigation')}
        placement="right"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        width={250}
        styles={{ 
          body: { backgroundColor: "#0E111B", padding: "0" }, 
          header: { backgroundColor: "#0E111B", borderBottom: "1px solid #21273a", color: "white" } 
        }}
      >
        <div className="mobileNav">
          <NavLink to="/" className="link" onClick={() => setIsDrawerOpen(false)} end>
            <div className="headerItem mobileItem"><HomeOutlined style={{ marginRight: "10px" }} /> {t('home')}</div>
          </NavLink>
          <NavLink to="/charts" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><LineChartOutlined style={{ marginRight: "10px" }} /> {t('markets')}</div>
          </NavLink>
          <NavLink to="/swap" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><SwapOutlined style={{ marginRight: "10px" }} /> {t('trade')}</div>
          </NavLink>
          <NavLink to="/history" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><HistoryOutlined style={{ marginRight: "10px" }} /> {t('transaction_history')}</div>
          </NavLink>
          <NavLink to="/about" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><InfoCircleOutlined style={{ marginRight: "10px" }} /> {t('about')}</div>
          </NavLink>
          <NavLink to="/chat" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><InfoCircleOutlined style={{ marginRight: "10px" }} /> {t('chat')}</div>
          </NavLink>
          <NavLink to="/contact" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><MailOutlined style={{ marginRight: "10px" }} /> {t('contact')}</div>
          </NavLink>
          <NavLink to="/settings" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><SettingOutlined style={{ marginRight: "10px" }} /> {t('settings')}</div>
          </NavLink>
          <NavLink to="/login" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><LoginOutlined style={{ marginRight: "10px" }} /> {t('login')}</div>
          </NavLink>
          <NavLink to="/signup" className="link" onClick={() => setIsDrawerOpen(false)}>
            <div className="headerItem mobileItem"><UserAddOutlined style={{ marginRight: "10px" }} /> {t('signup')}</div>
          </NavLink>
          {address && (
            <div className="headerItem mobileItem" onClick={disconnectWallet} style={{ color: "#ff4d4f" }}>
              <LogoutOutlined style={{ marginRight: "10px" }} /> {t('disconnect_wallet')}
            </div>
          )}
        </div>
      </Drawer>
    </header>
  )
}

export default Header