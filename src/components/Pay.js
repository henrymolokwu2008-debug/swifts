import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Input, Select, message, Spin, Modal, Tabs, Button, Descriptions } from 'antd';
import { 
  QrcodeOutlined, 
  SendOutlined, 
  CreditCardOutlined, 
  BankOutlined, 
  MobileOutlined, 
  GlobalOutlined,
  ArrowRightOutlined
} from "@ant-design/icons";
import { QrReader } from 'react-qr-reader';
import { ethers } from 'ethers';
import tokenList from '../tokenList.json';
import ERC20ABI from '../ERC20ABI.json';

const { Option } = Select;

function Pay({ address, provider, connectWallet }) {
  const { state } = useLocation();
  const [recipient, setRecipient] = useState("");
  const [token, setToken] = useState(state?.selectedToken || tokenList[0]);
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState("0");
  const [gasFee, setGasFee] = useState(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (state?.selectedToken) {
      setToken(state.selectedToken);
    }
  }, [state]);

  useEffect(() => {
    if (address && provider) {
      fetchBalance();
    }
  }, [address, provider, token]);

  async function fetchBalance() {
    try {
      if (token.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") {
        const rawBalance = await provider.getBalance(address);
        setBalance(ethers.utils.formatEther(rawBalance));
      } else {
        const contract = new ethers.Contract(token.address, ERC20ABI, provider);
        const rawBalance = await contract.balanceOf(address);
        setBalance(ethers.utils.formatUnits(rawBalance, token.decimals));
      }
    } catch (err) {
      console.error(err);
      setBalance("0");
    }
  }

  async function showConfirmModal() {
    if (!address || !provider) return message.error("Please connect wallet");
    if (!ethers.utils.isAddress(recipient)) return message.error("Invalid recipient address");
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) return message.error("Invalid amount");

    try {
      let estimate;
      if (token.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") {
        estimate = await provider.estimateGas({
          to: recipient,
          value: ethers.utils.parseEther(amount),
          from: address
        });
      } else {
        const contract = new ethers.Contract(token.address, ERC20ABI, provider);
        estimate = await contract.estimateGas.transfer(recipient, ethers.utils.parseUnits(amount, token.decimals));
      }
      const gasPrice = await provider.getGasPrice();
      const totalFee = estimate.mul(gasPrice);
      setGasFee(ethers.utils.formatEther(totalFee));
      setIsConfirmModalOpen(true);
    } catch (err) {
      console.error("Gas estimation failed", err);
      message.error("Failed to estimate gas. You may have insufficient funds.");
    }
  }

  async function handleTransfer() {
    setIsConfirmModalOpen(false);
    setIsLoading(true);
    try {
      const signer = provider.getSigner();
      let tx;

      if (token.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") {
        tx = await signer.sendTransaction({
          to: recipient,
          value: ethers.utils.parseEther(amount)
        });
      } else {
        const contract = new ethers.Contract(token.address, ERC20ABI, signer);
        tx = await contract.transfer(recipient, ethers.utils.parseUnits(amount, token.decimals));
      }

      message.info("Transaction sent! Waiting for confirmation...");
      await tx.wait();
      message.success(
        <span>
          Transfer successful!{" "}
          <a href={`https://etherscan.io/tx/${tx.hash}`} target="_blank" rel="noreferrer" style={{ color: '#5981F3', fontWeight: 'bold' }}>
            View on Etherscan
          </a>
        </span>
      );
      setAmount("");
      fetchBalance();
    } catch (err) {
      console.error(err);
      message.error(err.message || "Transfer failed");
    } finally {
      setIsLoading(false);
    }
  }

  const cryptoTransferUI = (
    <div className="inputs">
        <div style={{ padding: "10px 0", color: "#51586f" }}>Send crypto to any wallet address instantly.</div>
        <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
          <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Recipient Address</div>
          <Input
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            suffix={
              <QrcodeOutlined 
                onClick={() => setIsScannerOpen(true)}
                style={{ cursor: "pointer", color: "#5981F3" }}
              />
            }
          />
          <Modal
            title="Scan Recipient Address"
            open={isScannerOpen}
            onCancel={() => setIsScannerOpen(false)}
            footer={null}
            destroyOnClose
          >
            <QrReader
              onResult={(result, error) => {
                if (!!result) {
                  setRecipient(result?.text);
                  setIsScannerOpen(false);
                }
                if (!!error) {
                  if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
                    message.error("Camera permission denied. Please allow access in settings.");
                    setIsScannerOpen(false);
                  }
                }
              }}
              constraints={{ facingMode: 'environment' }}
              containerStyle={{ width: '100%' }}
            />
          </Modal>
        </div>

        <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
          <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Asset</div>
          <Select
            value={token.ticker}
            style={{ width: '100%' }}
            onChange={(val) => setToken(tokenList.find(t => t.ticker === val))}
            dropdownStyle={{ backgroundColor: "#0e111b" }}
          >
            {tokenList.map((t) => (
              <Option key={t.ticker} value={t.ticker}>
                <img src={t.img} alt={t.ticker} style={{ width: '20px', marginRight: '10px' }} />
                {t.name} ({t.ticker})
              </Option>
            ))}
          </Select>
        </div>

        <div className="inputFieldContainer">
          <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Amount</div>
          <Input placeholder="0.0" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <div className="assetBalance">
            Balance: {parseFloat(balance).toFixed(4)} {token.ticker}
            <span className="maxButton" onClick={() => setAmount(balance)}>MAX</span>
          </div>
        </div>
        <div className="swapButton" onClick={() => address ? showConfirmModal() : connectWallet()} style={{ marginTop: "20px" }}>
          {isLoading ? <Spin size="small" /> : (address ? "Review Transfer" : "Connect Wallet")}
        </div>

        <Modal
          title="Confirm Transaction"
          open={isConfirmModalOpen}
          onOk={handleTransfer}
          onCancel={() => setIsConfirmModalOpen(false)}
          okText="Confirm Send"
          cancelText="Cancel"
          okButtonProps={{ style: { backgroundColor: "#5981F3" } }}
        >
          <div style={{ marginTop: "20px" }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="From">{address}</Descriptions.Item>
              <Descriptions.Item label="Recipient">{recipient}</Descriptions.Item>
              <Descriptions.Item label="Amount">{amount} {token.ticker}</Descriptions.Item>
              <Descriptions.Item label="Est. Gas Fee">{gasFee ? `${parseFloat(gasFee).toFixed(6)} ETH` : "Calculating..."}</Descriptions.Item>
              <Descriptions.Item label="Network">Ethereum</Descriptions.Item>
            </Descriptions>
            <div style={{ marginTop: "15px", color: "#51586f", fontSize: "12px" }}>
              Please verify the recipient address and amount. Transactions on the blockchain are irreversible.
            </div>
          </div>
        </Modal>
    </div>
  );

  const cardPaymentUI = (
    <div className="inputs">
      <div style={{ padding: "10px 0", color: "#51586f" }}>Buy crypto or pay directly using your Visa/Mastercard.</div>
      <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Select Fiat Currency</div>
        <Select defaultValue="USD" style={{ width: '100%' }} dropdownStyle={{ backgroundColor: "#0e111b" }}>
          <Option value="USD">USD - US Dollar</Option>
          <Option value="EUR">EUR - Euro</Option>
          <Option value="GBP">GBP - British Pound</Option>
        </Select>
      </div>
      <div className="inputFieldContainer">
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Amount to Pay</div>
        <Input placeholder="0.00" prefix="$" />
      </div>
      <div className="swapButton" style={{ marginTop: "20px" }}>Continue to Card Provider</div>
    </div>
  );

  const bankTransferUI = (
    <div className="inputs">
      <div style={{ padding: "10px 0", color: "#51586f" }}>Direct wire transfers via SEPA, Swift or ACH.</div>
      <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Transfer Method</div>
        <Select defaultValue="sepa" style={{ width: '100%' }} dropdownStyle={{ backgroundColor: "#0e111b" }}>
          <Option value="sepa">SEPA (Europe)</Option>
          <Option value="ach">ACH (USA)</Option>
          <Option value="swift">Swift (Global)</Option>
        </Select>
      </div>
      <Button type="primary" block icon={<ArrowRightOutlined />} style={{ height: "45px", borderRadius: "10px", marginTop: "10px", backgroundColor: "#5981F3" }}>
        Get Bank Details
      </Button>
    </div>
  );

  const mobileTopUpUI = (
    <div className="inputs">
      <div style={{ padding: "10px 0", color: "#51586f" }}>Reload mobile airtime for any phone worldwide.</div>
      <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Phone Number</div>
        <Input placeholder="+1 234 567 890" prefix={<MobileOutlined />} />
      </div>
      <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Select Carrier</div>
        <Select placeholder="Auto-detecting..." style={{ width: '100%' }} dropdownStyle={{ backgroundColor: "#0e111b" }} disabled />
      </div>
      <div className="swapButton" style={{ marginTop: "20px" }}>Browse Top-up Plans</div>
    </div>
  );

  const esimUI = (
    <div className="inputs">
      <div style={{ padding: "10px 0", color: "#51586f" }}>Purchase global eSIM data plans using your crypto balance.</div>
      <div className="inputFieldContainer" style={{ marginBottom: "15px" }}>
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Destination Country</div>
        <Select showSearch placeholder="Search country..." style={{ width: '100%' }} dropdownStyle={{ backgroundColor: "#0e111b" }}>
          <Option value="usa">United States</Option>
          <Option value="uk">United Kingdom</Option>
          <Option value="uae">United Arab Emirates</Option>
          <Option value="jp">Japan</Option>
        </Select>
      </div>
      <div className="inputFieldContainer">
        <div style={{ color: "#51586f", marginBottom: "5px", fontSize: "14px" }}>Data Plan</div>
        <Select placeholder="Select package" style={{ width: '100%' }} dropdownStyle={{ backgroundColor: "#0e111b" }}>
          <Option value="1gb">1 GB - 7 Days</Option>
          <Option value="3gb">3 GB - 30 Days</Option>
          <Option value="10gb">10 GB - 30 Days</Option>
        </Select>
      </div>
      <div className="swapButton" style={{ marginTop: "20px" }}>Purchase eSIM</div>
    </div>
  );

  const tabItems = [
    {
      key: '1',
      label: <span><SendOutlined /> Crypto</span>,
      children: cryptoTransferUI,
    },
    {
      key: '2',
      label: <span><CreditCardOutlined /> Card</span>,
      children: cardPaymentUI,
    },
    {
      key: '3',
      label: <span><BankOutlined /> Bank</span>,
      children: bankTransferUI,
    },
    {
      key: '4',
      label: <span><MobileOutlined /> Top-up</span>,
      children: mobileTopUpUI,
    },
    {
      key: '5',
      label: <span><GlobalOutlined /> eSIM</span>,
      children: esimUI,
    },
  ];

  return (
    <div className="tradeBox" style={{ width: "450px" }}>
      <div className="tradeBoxHeader">
        <h4>Pay Hub</h4>
      </div>
      <Tabs 
        defaultActiveKey="1" 
        items={tabItems} 
        className="payTabs"
        centered
      />
    </div>
  );
}

export default Pay;