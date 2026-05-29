import React, { useState, useEffect } from 'react';
import HeaderBalance from './HeaderBalance';
import { ethers } from "ethers";
import tokenList from "../tokenList.json";
import ERC20ABI from "../ERC20ABI.json";
import { Card, Statistic, Row, Col, Spin, Table, Avatar, Tooltip, message, Button, Modal, Input, Select } from "antd";
import { SendOutlined, CopyOutlined, WalletOutlined, DownloadOutlined, SwapOutlined, ShoppingOutlined, EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import logo from "../swift-logo.svg";

function Home({ address, provider, disconnect, connectWallet, ensName, network }) {
  const [totalBalance, setTotalBalance] = useState(0);
  const navigate = useNavigate();
  const [balances, setBalances] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBalanceHidden, setIsBalanceHidden] = useState(() => {
    return localStorage.getItem('swift_hide_balance') === 'true';
  });

  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [sendToken, setSendToken] = useState(tokenList[0]);
  const [sendRecipient, setSendRecipient] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [gasFee, setGasFee] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [followed, setFollowed] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    localStorage.setItem('swift_hide_balance', isBalanceHidden);
  }, [isBalanceHidden]);

  async function fetchPortfolioValue() {
    if (!address || !provider) {
      setTotalBalance(0);
      return;
    }

    setIsLoading(true);

    try {
      const tokenDataPromises = tokenList.map(async (token) => {
        try {
          let balance;
          if (token.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") { // ETH
            const rawBalance = await provider.getBalance(address);
            balance = ethers.utils.formatEther(rawBalance);
          } else { // ERC-20
            const contract = new ethers.Contract(token.address, ERC20ABI, provider);
            const rawBalance = await contract.balanceOf(address);
            balance = ethers.utils.formatUnits(rawBalance, token.decimals);
          }
          const usdValue = token.price ? parseFloat(balance) * token.price : 0;
          return {
            ...token,
            balance: parseFloat(balance).toFixed(4),
            usdValue: usdValue.toFixed(2)
          };
        } catch (err) {
          console.error(`Error fetching balance for ${token.ticker}:`, err);
          return { ...token, balance: "0.0000", usdValue: "0.00" };
        }
      });

      const tokenData = await Promise.all(tokenDataPromises);
      const totalValue = tokenData.reduce((acc, curr) => acc + parseFloat(curr.usdValue), 0);
      setTotalBalance(totalValue);
      setBalances(tokenData);
    } catch (error) {
      console.error("Error fetching portfolio value:", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem('swift_profile'));
      if (p) setProfile(p);
    } catch (e) {}
    fetchPortfolioValue();
  }, [address, provider]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchPortfolioValue();
    }, 30000);
    return () => clearInterval(interval);
  }, [address, provider]);

  useEffect(() => {
    const estimateGas = async () => {
      // Validate inputs before attempting to estimate gas
      if (
        !address || 
        !provider || 
        !sendRecipient || 
        !sendAmount || 
        !ethers.utils.isAddress(sendRecipient) || 
        isNaN(sendAmount) || 
        parseFloat(sendAmount) <= 0
      ) {
        setGasFee(null);
        return;
      }

      try {
        let estimate;
        if (sendToken.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") { // ETH
          estimate = await provider.estimateGas({
            to: sendRecipient,
            value: ethers.utils.parseEther(sendAmount),
            from: address
          });
        } else { // ERC-20
          const contract = new ethers.Contract(sendToken.address, ERC20ABI, provider);
          estimate = await contract.estimateGas.transfer(sendRecipient, ethers.utils.parseUnits(sendAmount, sendToken.decimals));
        }
        const gasPrice = await provider.getGasPrice();
        const totalFee = estimate.mul(gasPrice);
        setGasFee(ethers.utils.formatEther(totalFee));
      } catch (err) {
        setGasFee(null); // Silent fail if estimation is not possible (e.g. insufficient funds)
      }
    };

    estimateGas();
  }, [sendToken, sendRecipient, sendAmount, address, provider]);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      message.success("Address copied to clipboard!");
    }
  };

  const clearSendInputs = () => {
    setSendToken(tokenList[0]);
    setSendRecipient("");
    setSendAmount("");
    setGasFee(null);
  };

  const toggleFollow = (ticker) => {
    setFollowed((prev) => prev.includes(ticker) ? prev.filter(t => t !== ticker) : [...prev, ticker]);
  };

  async function handleSend() {
    if (!address || !provider) return message.error("Please connect wallet");
    if (!ethers.utils.isAddress(sendRecipient)) return message.error("Invalid recipient address");
    if (!sendAmount || isNaN(sendAmount) || parseFloat(sendAmount) <= 0) return message.error("Invalid amount");

    setIsSending(true);
    try {
      const signer = provider.getSigner();
      let tx;

      if (sendToken.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") { // ETH
        tx = await signer.sendTransaction({
          to: sendRecipient,
          value: ethers.utils.parseEther(sendAmount)
        });
      } else { // ERC-20
        const contract = new ethers.Contract(sendToken.address, ERC20ABI, signer);
        tx = await contract.transfer(sendRecipient, ethers.utils.parseUnits(sendAmount, sendToken.decimals));
      }

      message.info("Transaction sent! Waiting for confirmation...");
      await tx.wait();
      message.success("Transfer successful!");
      setIsSendModalOpen(false);
      setSendAmount("");
      setSendRecipient("");
    } catch (err) {
      console.error(err);
      message.error(err.message || "Transfer failed");
    } finally {
      setIsSending(false);
    }
  }

  const columns = [
    {
      title: 'Asset',
      dataIndex: 'ticker',
      key: 'ticker',
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar src={record.img} size="small" style={{ marginRight: '8px' }} />
          <b>{text}</b>
        </div>
      ),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (value) => isBalanceHidden ? "****" : value,
    },
    {
      title: 'Value (USD)',
      dataIndex: 'usdValue',
      key: 'usdValue',
      render: (value) => isBalanceHidden ? "****" : `$${value}`,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button 
            type="primary" 
            size="small" 
            onClick={() => {
              setSendToken(record);
              setIsSendModalOpen(true);
            }}
            style={{ backgroundColor: '#5981F3', borderColor: '#5981F3', borderRadius: '6px' }}
          >
            Send
          </Button>
          <Button 
            size="small" 
            onClick={() => navigate("/swap", { state: { selectedToken: record } })}
            style={{ backgroundColor: 'transparent', color: '#5981F3', borderColor: '#5981F3', borderRadius: '6px' }}
          >
            Trade
          </Button>
        </div>
      )
    },
  ];

  return (
    <div className="homePage">
      {address && (
        <HeaderBalance 
          balance={isLoading ? "..." : (isBalanceHidden ? "****" : (balances.find(b => b.ticker === "ETH")?.balance || "0.0000"))} 
          symbol="ETH" 
          address={address}
          onDisconnect={disconnect}
          isPrivacyActive={isBalanceHidden}
        />
      )}
      <div className="hero" style={{ backgroundColor: '#080b12' }}>
        <div className="heroInner">
          <img 
            src={logo} 
            alt="Swift Crypto" 
            className="heroLogo" 
            style={{ filter: 'drop-shadow(0 0 15px rgba(89, 129, 243, 0.4)) drop-shadow(0 0 30px rgba(175, 120, 255, 0.2))' }}
          />
          <h1 
            className="heroTitle" 
            style={{ 
              background: 'linear-gradient(90deg, #5981F3 0%, #AF78FF 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block'
            }}
          >Swift Crypto</h1>
          <p className="heroSubtitle">Fast, secure swaps and portfolio tracking — built for crypto traders.</p>
          {address && (
            <div style={{ marginTop: 18, marginBottom: 8 }}>
              {isLoading ? (
                <Spin size="large" />
              ) : (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: '10px' }}>
                  <div style={{ color: '#9aa4c3', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    Total Portfolio
                    <Button 
                      type="text" 
                      size="small" 
                      icon={isBalanceHidden ? <EyeInvisibleOutlined /> : <EyeOutlined />} 
                      onClick={() => setIsBalanceHidden(!isBalanceHidden)}
                      style={{ color: '#9aa4c3', padding: 0, height: 'auto', display: 'flex', alignItems: 'center' }}
                    />
                  </div>
                  <div style={{ color: '#5981F3', fontSize: '34px', fontWeight: '700' }}>
                    {isBalanceHidden ? "****" : `$${parseFloat(totalBalance || 0).toFixed(2)}`}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="heroCTAs">
            {!address ? (
              <Button 
                type="primary" 
                size="large" 
                icon={<WalletOutlined />} 
                onClick={connectWallet} 
                style={{ backgroundColor: '#5981F3', borderColor: '#5981F3', height: '50px', padding: '0 40px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: 10 }}
              >
                Connect Wallet
              </Button>
            ) : (
              <>
                <Button type="primary" size="large" icon={<SwapOutlined />} onClick={() => navigate('/swap')} style={{ marginRight: 12, backgroundColor: '#5981F3', borderColor: '#5981F3', display: 'flex', alignItems: 'center', gap: 10 }}>
                  Swap
                </Button>
                <Button size="large" icon={<ShoppingOutlined />} onClick={() => navigate('/pay')} style={{ marginRight: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                  Buy
                </Button>
                <Button size="large" icon={<DownloadOutlined />} onClick={() => setIsReceiveModalOpen(true)} style={{ marginRight: 12, display: 'flex', alignItems: 'center', gap: 10 }}>
                  Receive
                </Button>
                <Button size="large" icon={<SendOutlined />} onClick={() => setIsSendModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  Send
                </Button>
              </>
            )}
          </div>

          {address && (
            <div className="profileCard" style={{ marginTop: 24, padding: '20px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '20px', border: '1px solid rgba(255, 255, 255, 0.05)', display: 'inline-block', minWidth: '320px', textAlign: 'left' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <Avatar style={{ backgroundColor: '#5981F3', verticalAlign: 'middle', boxShadow: '0 0 10px rgba(89, 129, 243, 0.3)' }} size={56}>
                  {profile?.username ? profile.username.slice(0, 1).toUpperCase() : (ensName ? ensName.slice(0, 1).toUpperCase() : 'W')}
                </Avatar>
                <div>
                  <div style={{ fontWeight: 700, color: 'white', fontSize: '18px' }}>
                    {profile?.username || ensName || `${address.slice(0, 6)}...${address.slice(-4)}`}
                  </div>
                  <div style={{ color: '#9aa4c3', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span className="status-indicator" style={{ width: '6px', height: '6px', margin: 0 }}></span>
                    {network} Network
                  </div>
                </div>
              </div>
              
              <div style={{ marginTop: 15, borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: 12 }}>
                <div style={{ color: '#5F6783', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Wallet Address</div>
                <div style={{ color: '#9aa4c3', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }} onClick={copyAddress}>
                   {address} <CopyOutlined style={{ fontSize: '12px', color: '#5981F3' }} />
                </div>
              </div>

              {profile?.bio && (
                <div style={{ color: '#9aa4c3', marginTop: 12, fontSize: '13px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: 10 }}>
                  {profile.bio}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="featuresSection" style={{ backgroundColor: '#080b12', padding: '60px 20px' }}>
        <Row gutter={[24, 24]} justify="center">
          <Col xs={24} sm={12} md={6}>
            <Card 
              className="featureCard statCard" 
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px' }}
            >
              <div className="featureIcon">🔒</div>
              <h3 style={{ color: 'white' }}>Secure</h3>
              <p className="featureText" style={{ color: '#9aa4c3' }}>Non-custodial wallet support and on-chain transactions.</p>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card 
              className="featureCard statCard" 
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px' }}
            >
              <div className="featureIcon">⚡</div>
              <h3 style={{ color: 'white' }}>Fast</h3>
              <p className="featureText" style={{ color: '#9aa4c3' }}>Optimized routing for low-latency swaps.</p>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card 
              className="featureCard statCard" 
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px' }}
            >
              <div className="featureIcon">💱</div>
              <h3 style={{ color: 'white' }}>Low Fees</h3>
              <p className="featureText" style={{ color: '#9aa4c3' }}>Competitive fees and aggregated liquidity.</p>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Card 
              className="featureCard statCard" 
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '16px' }}
            >
              <div className="featureIcon">📊</div>
              <h3 style={{ color: 'white' }}>Portfolio</h3>
              <p className="featureText" style={{ color: '#9aa4c3' }}>Track balances across tokens and networks.</p>
            </Card>
          </Col>
        </Row>
      </div>
      
      {/* New sections: Popular tokens, Predictions, Perps, Following */}
      <div className="homeExtras" style={{ maxWidth: 1100, width: '100%', margin: '0 auto 40px auto' }}>
        <Row gutter={[16,16]}>
          <Col xs={24} md={12} lg={6}>
            <Card 
              className="statCard"
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px' }}
            >
              <h4 style={{ color: 'white' }}>Popular Tokens</h4>
              <div className="popularTokens">
                {tokenList.slice(0,8).map((t) => (
                  <div key={t.ticker} className="tokenChip">
                    <Avatar src={t.img} size={28} />
                    <div style={{ marginLeft: 8 }}>
                      <div style={{ color: 'white', fontWeight: 600 }}>{t.ticker}</div>
                      <div style={{ color: '#9aa4c3', fontSize: 12 }}>${(t.price || 0).toFixed(2)}</div>
                    </div>
                    <Button type={followed.includes(t.ticker) ? 'primary' : 'default'} size="small" style={{ marginLeft: 'auto' }} onClick={() => toggleFollow(t.ticker)}>
                      {followed.includes(t.ticker) ? 'Following' : 'Follow'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </Col>

          <Col xs={24} md={12} lg={6}>
            <Card 
              className="statCard"
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px' }}
            >
              <h4 style={{ color: 'white' }}>Predictions</h4>
              <div className="predictionsGrid">
                {[{t:'ETH',p:2.5},{t:'BTC',p:1.8},{t:'LINK',p:4.2}].map((p)=> (
                  <div key={p.t} className="predictionCard">
                    <div style={{ fontWeight:700 }}>{p.t}</div>
                    <div style={{ color: p.p>=0? '#3f8600' : '#cf1322' }}>{p.p}%</div>
                  </div>
                ))}
              </div>
            </Card>
          </Col>

          <Col xs={24} md={12} lg={6}>
            <Card 
              className="statCard"
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px' }}
            >
              <h4 style={{ color: 'white' }}>Perps</h4>
              <div className="perpList">
                {[{m:'ETH-PERP',dir:'+1.2%'},{m:'BTC-PERP',dir:'-0.4%'},{m:'LINK-PERP',dir:'+3.5%'}].map(item => (
                  <div key={item.m} className="perpItem">
                    <div style={{ color: 'white', fontWeight: 600 }}>{item.m}</div>
                    <div style={{ color: '#9aa4c3' }}>{item.dir}</div>
                  </div>
                ))}
              </div>
            </Card>
          </Col>

          <Col xs={24} md={12} lg={6}>
            <Card 
              className="statCard"
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px' }}
            >
              <h4 style={{ color: 'white' }}>Following</h4>
              <div className="followingList">
                {followed.length === 0 ? (
                  <div style={{ color: '#9aa4c3' }}>You are not following any tokens yet.</div>
                ) : (
                  followed.map(t => (
                    <div key={t} className="followingItem">
                      <div style={{ color: 'white' }}>{t}</div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      {/* Removed duplicate lower balance card — total portfolio shown in hero */}
      {address && (
        <Row justify="center" style={{ marginTop: '40px' }}>
          <Col xs={24} sm={22} md={16}>
            <Table 
              dataSource={balances} 
              columns={columns} 
              pagination={false} 
              loading={isLoading}
              rowKey="address"
              className="portfolioTable"
            />
          </Col>
        </Row>
      )}

      {address && (
        <Row justify="center">
          <Col xs={24} sm={22} md={16}>
            <div 
              className="recentActivityCard"
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '20px', borderRadius: '16px', marginTop: '20px' }}
            >
              <h3 style={{ color: 'white', marginBottom: 8 }}>Recent Activity</h3>
              <div style={{ color: '#9aa4c3' }}>No recent transactions — your activity will appear here.</div>
            </div>
          </Col>
        </Row>
      )}

      <Modal
        title="Receive Assets"
        open={isReceiveModalOpen}
        onCancel={() => setIsReceiveModalOpen(false)}
        footer={null}
        centered
      >
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <div style={{ marginBottom: '20px' }}>
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${address}`} 
              alt="QR Code" 
              style={{ borderRadius: '10px', border: '5px solid white' }}
            />
          </div>
          <div style={{ color: 'white', marginBottom: '10px', fontSize: '16px' }}>Your Wallet Address</div>
          <div style={{ 
            background: '#1f2639', 
            padding: '10px', 
            borderRadius: '10px', 
            color: '#51586f',
            wordBreak: 'break-all',
            cursor: 'pointer'
          }} onClick={copyAddress}>
            {address} <CopyOutlined style={{ marginLeft: '10px' }} />
          </div>
          <div style={{ marginTop: '15px', color: '#5F6783', fontSize: '12px' }}>
            Only send Ethereum and supported ERC-20 tokens to this address.
          </div>
        </div>
      </Modal>

      <Modal
        title="Quick Send"
        open={isSendModalOpen}
        onCancel={() => setIsSendModalOpen(false)}
        onOk={handleSend}
        okText="Send"
        confirmLoading={isSending}
        okButtonProps={{ style: { backgroundColor: '#5981F3' } }}
      >
        <div style={{ textAlign: 'right', marginBottom: '-10px' }}>
          <Button type="link" size="small" onClick={clearSendInputs} style={{ color: '#5F6783', fontSize: '12px', padding: 0 }}>
            Clear All
          </Button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
          <Select
            value={sendToken?.ticker}
            style={{ width: '100%' }}
            onChange={(val) => setSendToken(tokenList.find(t => t.ticker === val))}
          >
            {tokenList.map((t) => (
              <Select.Option key={t.ticker} value={t.ticker}>
                {t.name} ({t.ticker})
              </Select.Option>
            ))}
          </Select>
          <Input placeholder="Recipient Address (0x...)" value={sendRecipient} onChange={(e) => setSendRecipient(e.target.value)} />
          <div className="inputFieldContainer">
            <Input placeholder="Amount" value={sendAmount} onChange={(e) => setSendAmount(e.target.value)} />
            <div className="assetBalance">
              Balance: {isBalanceHidden ? "****" : (balances.find(b => b.ticker === sendToken?.ticker)?.balance || "0.0000")}
              <span className="maxButton" onClick={() => setSendAmount(balances.find(b => b.ticker === sendToken?.ticker)?.balance || "0")}>MAX</span>
            </div>
          </div>
          {gasFee && (
            <div style={{ fontSize: '12px', color: '#5F6783', textAlign: 'right', marginTop: '-10px' }}>
              Est. Gas Fee: {parseFloat(gasFee).toFixed(6)} ETH (${(parseFloat(gasFee) * (tokenList.find(t => t.ticker === "ETH")?.price || 0)).toFixed(2)})
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default Home;