import "./App.css";
import Header from "./components/Header";
import Swap from "./components/Swap";
import Home from "./components/Home";
import Tokens from "./components/Tokens";
import Pay from "./components/Pay";
import Charts from "./components/Charts";
import Login from "./components/Login";
import SignUp from "./components/SignUp";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import Settings from "./components/Settings";
import About from "./components/About";
import Chat from "./components/Chat";
import History from "./components/History";
import { Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { ConfigProvider, theme as antdTheme } from "antd";
import { GoogleOAuthProvider } from '@react-oauth/google';

function App() {
  const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";
  const [address, setAddress] = useState(null);
  const [provider, setProvider] = useState(null);
  const [ensName, setEnsName] = useState(null);
  const [history, setHistory] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem('app-theme') || 'dark');
  const [network, setNetwork] = useState('Ethereum');

  useEffect(() => {
    localStorage.setItem('app-theme', theme);
    document.body.className = theme === 'light' ? 'light-mode' : '';
  }, [theme]);

  async function connectWallet() {
    if (window.ethereum) {
      try {
        const newProvider = new ethers.providers.Web3Provider(window.ethereum);
        const accounts = await newProvider.send("eth_requestAccounts", []);
        setAddress(accounts[0]);
        setProvider(newProvider);
        try {
          const name = await newProvider.lookupAddress(accounts[0]);
          setEnsName(name);
        } catch (e) {
          setEnsName(null);
        }
      } catch (err) {
        console.error("User denied account access");
      }
    } else {
      alert("Please install a Web3 wallet like MetaMask!");
    }
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
    <ConfigProvider
      theme={{
        algorithm: theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      }}
    >
    <div className={`App ${theme}`}>
      <Header address={address} ensName={ensName} theme={theme} network={network} setAddress={setAddress} setProvider={setProvider} connectWallet={connectWallet} />
      <div className="mainWindow">
        <Routes>
          <Route 
            path="/" 
            element={<Home 
              address={address} 
              provider={provider} 
              network={network}
              ensName={ensName}
              connectWallet={connectWallet} 
              disconnect={() => { setAddress(null); setProvider(null); }} 
            />} />
          <Route path="/swap" element={<Swap address={address} provider={provider} connectWallet={connectWallet} setHistory={setHistory} history={history} />} />
          <Route path="/tokens" element={<Tokens />} />
          <Route path="/pay" element={<Pay address={address} provider={provider} connectWallet={connectWallet} />} />
          <Route path="/charts" element={<Charts />} />
          <Route path="/history" element={<History history={history} />} />
          <Route path="/about" element={<About />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/contact" element={<div className="mainWindow">Contact Page</div>} />
          <Route path="/login" element={<Login connectWallet={connectWallet} />} />
          <Route path="/signup" element={<SignUp connectWallet={connectWallet} />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/settings" element={<Settings theme={theme} setTheme={setTheme} network={network} setNetwork={setNetwork} address={address} setAddress={setAddress} setProvider={setProvider} />} />
        </Routes>
      </div>
    </div>
    </ConfigProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
