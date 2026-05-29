import React, { useState } from 'react';
import './HeaderBalance.css';
import { LogoutOutlined, CopyOutlined, CheckOutlined } from "@ant-design/icons";
import { Tooltip, message } from "antd";

const HeaderBalance = ({ balance = "0.00", symbol = "ETH", address, onDisconnect, isPrivacyActive }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      message.success("Address copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="header-balance-container">
      <div className="balance-pill">
        <div className="status-indicator" />
        <span className="balance-value">
          {balance} <span className="currency-symbol">{symbol}</span>
        </span>
      </div>
      <Tooltip 
        title={
          <div onClick={copyToClipboard} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
            {copied ? (
              <span className="copied-state" style={{ color: '#52c41a', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <CheckOutlined /> Copied!
              </span>
            ) : (
              <>{isPrivacyActive ? "Address Hidden" : address} <CopyOutlined /></>
            )}
          </div>
        } 
        placement="bottomRight"
      >
        <button className="disconnect-button" onClick={onDisconnect}>
          <LogoutOutlined />
          <span>Disconnect</span>
        </button>
      </Tooltip>
    </div>
  );
};

export default HeaderBalance;