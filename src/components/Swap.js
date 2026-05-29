import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Input, Popover, Radio, Modal, message, Spin } from "antd";
import { 
  ArrowDownOutlined,
  DownOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import tokenList from "../tokenList.json";
import ERC20ABI from "../ERC20ABI.json";
import { ethers } from "ethers";
import { useTranslation } from "react-i18next";

function Swap(props) {
  const { t } = useTranslation();
  const ONE_INCH_API_KEY = process.env.REACT_APP_1INCH_KEY;
  const ONE_INCH_ROUTER = "0x1111111254fb6c44bac0bed2854e76f90643097d";

  const { state } = useLocation();
  const { address, provider, connectWallet, setHistory, history } = props;
  const [tokenOne, setTokenOne] = useState(state?.selectedToken || tokenList[0]);
  const [tokenTwo, setTokenTwo] = useState(tokenList[1]);
  const [isOpen, setIsOpen] = useState(false);
  const [tokenOneAmount, setTokenOneAmount] = useState("");
  const [tokenTwoAmount, setTokenTwoAmount] = useState("");
  const [tokenOneDollarValue, setTokenOneDollarValue] = useState(null);
  const [tokenTwoDollarValue, setTokenTwoDollarValue] = useState(null);
  const [changeToken, setChangeToken] = useState(1);
  const [slippage, setSlippage] = useState(0.5);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [gasFee, setGasFee] = useState(null);

  useEffect(() => {
    if (state?.selectedToken) {
      setTokenOne(state.selectedToken);
    }
  }, [state]);

  const calculateDollarValue = (amount, token) => {
    if (!amount || !token || !token.price) return null;
    return (parseFloat(amount) * token.price).toFixed(2);
  };

  const [tokenOneBalance, setTokenOneBalance] = useState(null);
  const [tokenTwoBalance, setTokenTwoBalance] = useState(null);

  async function fetchQuote() {
    if (!tokenOneAmount || isNaN(tokenOneAmount)) return;

    const amount = ethers.utils.parseUnits(tokenOneAmount, tokenOne.decimals).toString();
    
    try {
      const res = await fetch(
        `https://api.1inch.dev/swap/v5.2/1/quote?src=${tokenOne.address}&dst=${tokenTwo.address}&amount=${amount}`,
        { headers: { "Authorization": `Bearer ${ONE_INCH_API_KEY}` } }
      );
      const quote = await res.json();
      setTokenTwoAmount(ethers.utils.formatUnits(quote.toAmount, tokenTwo.decimals));

      if (provider) {
        const gasPrice = await provider.getGasPrice();
        const totalFee = ethers.BigNumber.from(quote.estimatedGas).mul(gasPrice);
        setGasFee(ethers.utils.formatEther(totalFee));
      }
    } catch (err) {
      console.error("Quote fetch failed", err);
      setGasFee(null);
    }
  }

  async function performSwap() {
    if (!address || !provider) return message.error("Please connect wallet");

    setIsLoading(true);
    const signer = provider.getSigner();
    const amount = ethers.utils.parseUnits(tokenOneAmount, tokenOne.decimals);

    try {
      // 1. Handle Approval for ERC20 (Skip for ETH)
      if (tokenOne.address !== "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") {
        const tokenContract = new ethers.Contract(tokenOne.address, ERC20ABI, signer);
        const allowance = await tokenContract.allowance(address, ONE_INCH_ROUTER);

        if (allowance.lt(amount)) {
          message.info("Waiting for token approval...");
          const approveTx = await tokenContract.approve(ONE_INCH_ROUTER, amount);
          await approveTx.wait();
          message.success("Token approved!");
        }
      }

      // 2. Fetch Swap Transaction Data
      message.info("Fetching swap data...");
      const res = await fetch(
        `https://api.1inch.dev/swap/v5.2/1/swap?src=${tokenOne.address}&dst=${tokenTwo.address}&amount=${amount.toString()}&from=${address}&slippage=${slippage}`,
        { headers: { "Authorization": `Bearer ${ONE_INCH_API_KEY}` } }
      );
      
      const txData = await res.json();

      if (txData.error) throw new Error(txData.description);

      // 3. Execute Swap
      const tx = {
        from: txData.tx.from,
        to: txData.tx.to,
        data: txData.tx.data,
        value: txData.tx.value,
        gasPrice: txData.tx.gasPrice,
      };

      const transaction = await signer.sendTransaction(tx);
      message.loading("Transaction pending...");
      
      const receipt = await transaction.wait();
      if (receipt.status === 1) {
        message.success("Swap successful!");
        
        const newRecord = {
          key: Date.now(),
          date: new Date().toLocaleString(),
          fromToken: tokenOne.ticker,
          fromAmount: tokenOneAmount,
          toToken: tokenTwo.ticker,
          toAmount: tokenTwoAmount,
          status: "Success"
        };
        setHistory([newRecord, ...history]);
        fetchBalances();
      } else {
        message.error("Swap failed on-chain");
      }
    } catch (err) {
      console.error(err);
      message.error(err.message || "Swap failed");
    } finally {
      setIsLoading(false);
    }
  }

  async function fetchBalances() {
    if (!address || !provider) return;

    try {
      // Fetch balance for tokenOne
      if (tokenOne.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") { // ETH
        const ethBalance = await provider.getBalance(address);
        setTokenOneBalance(ethers.utils.formatEther(ethBalance));
      } else { // ERC-20
        const tokenContract = new ethers.Contract(tokenOne.address, ERC20ABI, provider);
        const balance = await tokenContract.balanceOf(address);
        setTokenOneBalance(ethers.utils.formatUnits(balance, tokenOne.decimals));
      }

      // Fetch balance for tokenTwo
      if (tokenTwo.address === "0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee") { // ETH
        const ethBalance = await provider.getBalance(address);
        setTokenTwoBalance(ethers.utils.formatEther(ethBalance));
      } else { // ERC-20
        const tokenContract = new ethers.Contract(tokenTwo.address, ERC20ABI, provider);
        const balance = await tokenContract.balanceOf(address);
        setTokenTwoBalance(ethers.utils.formatUnits(balance, tokenTwo.decimals));
      }
    } catch (error) {
      console.error("Error fetching balances:", error);
      message.error("Failed to fetch token balances.");
    }
  }

  function openModal(asset) {
    setChangeToken(asset);
    setIsOpen(true);
    setSearchTerm("");
  }

  function modifyToken(token) {
    if (changeToken === 1) {
      setTokenOne(token);
    } else {
      setTokenTwo(token);
    }
    fetchBalances(); // Re-fetch balances when token changes
    setIsOpen(false);
  }

  function handleSlippageChange(e) {
    setSlippage(e.target.value);
  }

  function changeAmount(e) {
    setTokenOneAmount(e.target.value);
  }

  function switchTokens() {
    const one = tokenOne;
    const two = tokenTwo;
    const oneVal = tokenOneAmount;
    const twoVal = tokenTwoAmount;
    const oneDollarVal = tokenOneDollarValue;
    const twoDollarVal = tokenTwoDollarValue;
    const oneBalance = tokenOneBalance;
    const twoBalance = tokenTwoBalance;
    setTokenOne(two);
    setTokenTwo(one);
    setTokenOneAmount(twoVal);
    setTokenTwoAmount(oneVal);
    setTokenOneDollarValue(twoDollarVal);
    setTokenTwoDollarValue(oneDollarVal);
    setTokenOneBalance(twoBalance);
    setTokenTwoBalance(oneBalance);
    // No need to call fetchBalances here, as the useEffect below will trigger
  }

  useEffect(() => {
    setTokenOneDollarValue(calculateDollarValue(tokenOneAmount, tokenOne));
    fetchQuote();
  }, [tokenOne, tokenTwo, tokenOneAmount]);

  useEffect(() => {
    setTokenTwoDollarValue(calculateDollarValue(tokenTwoAmount, tokenTwo));
  }, [tokenTwoAmount, tokenTwo]);

  useEffect(() => {
    fetchBalances();
  }, [tokenOne, tokenTwo, address, provider]);

  const settings = (
    <>
      <div>{t('slippage_tolerance')}</div>
      <div>
        <Radio.Group value={slippage} onChange={handleSlippageChange}>
          <Radio.Button value={0.5}>0.5%</Radio.Button>
          <Radio.Button value={2.5}>2.5%</Radio.Button>
          <Radio.Button value={5.0}>5.0%</Radio.Button>
        </Radio.Group>
      </div>
    </>
  );

  return (
    <>
      <Modal
        open={isOpen}
        footer={null}
        onCancel={() => setIsOpen(false)}
        title={t('select_a_token')}
      >
        <div className="modalContent">
          <Input
            placeholder={t('search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginBottom: "20px" }}
          />
          {tokenList?.filter((token) => 
            token.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            token.ticker.toLowerCase().includes(searchTerm.toLowerCase())
          ).map((e, i) => {
            return (
              <div
                className="tokenChoice"
                key={e.address}
                onClick={() => modifyToken(e)}
              >
                <img src={e.img} alt={e.ticker} className="tokenLogo" />
                <div className="tokenName">
                  <div className="tokenName">{e.name}</div>
                  <div className="tokenTicker">{e.ticker}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Modal>
    <div className="tradeBox">
      <div className="tradeBoxHeader">
        <h4>{t('swap')}</h4>
        <Popover
          content={settings}
          title={t('settings')}
          trigger="click"
          placement="bottomRight"
        >
          <SettingOutlined className="cog" />
        </Popover>
      </div>
      <div className="inputs">
        <div className="inputFieldContainer">
          <Input
            placeholder="0"
            value={tokenOneAmount}
            onChange={changeAmount}
          />
          <div className="assetBalance">
            {t('balance')}: {tokenOneBalance !== null ? parseFloat(tokenOneBalance).toFixed(4) : '0.0000'}
            {tokenOneBalance && (
              <span className="maxButton" onClick={() => setTokenOneAmount(tokenOneBalance)}>MAX</span>
            )}
          </div>
          {tokenOneDollarValue && <div className="dollarAmount">${tokenOneDollarValue}</div>}
        </div>
        <div className="inputFieldContainer">
          <Input
            placeholder="0"
            value={tokenTwoAmount}
            disabled={true}
          />
          <div className="assetBalance">{t('balance')}: {tokenTwoBalance !== null ? parseFloat(tokenTwoBalance).toFixed(4) : '0.0000'}</div>
          {tokenTwoDollarValue && <div className="dollarAmount">${tokenTwoDollarValue}</div>}
        </div>
        {gasFee && (
          <div style={{ fontSize: '11px', color: '#5F6783', marginTop: '5px', textAlign: 'right', width: '100%' }}>
            {t('est_gas_fee')}: {parseFloat(gasFee).toFixed(6)} ETH
          </div>
        )}
        <div className="switchButton" onClick={switchTokens}>
          <ArrowDownOutlined className="switchArrow" />
        </div>
        <div className="assetOne" onClick={() => openModal(1)}>
          <img src={tokenOne.img} alt="assetOneLogo" className="assetLogo" />
          {tokenOne.ticker}
          <DownOutlined />
        </div>
        <div className="assetTwo" onClick={() => openModal(2)}>
          <img src={tokenTwo.img} alt="assetTwoLogo" className="assetLogo" />
          {tokenTwo.ticker}
          <DownOutlined />
        </div>
      </div>
      <div 
        className="swapButton" 
        style={{ opacity: address && (!tokenOneAmount || isLoading) ? 0.5 : 1, cursor: address && (!tokenOneAmount || isLoading) ? 'not-allowed' : 'pointer' }}
        onClick={() => address ? (isLoading ? null : performSwap()) : connectWallet()}
      >
        {isLoading ? <Spin size="small" /> : (address ? t('swap') : t('connect_wallet'))}
      </div>
    </div>
    </>
  )
}

export default Swap