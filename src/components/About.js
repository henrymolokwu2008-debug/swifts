import React from 'react';
import { Card, Row, Col, Button } from 'antd';
import logo from '../swift-logo.svg';

function About() {
  return (
    <div className="aboutPage">
      <div className="aboutHero">
        <img src={logo} alt="Swift" className="aboutLogo" />
        <div className="aboutHeroText">
          <h1>Swift</h1>
          <p className="aboutSubtitle">A simple, secure, and fast interface to manage your crypto portfolio and trades.</p>
          <div style={{ marginTop: 16 }}>
            <Button type="primary" style={{ marginRight: 8, backgroundColor: '#5981F3', borderColor: '#5981F3' }}>Get Started</Button>
            <Button>Docs</Button>
          </div>
        </div>
      </div>

      <div className="aboutContent">
        <Row gutter={[24, 24]}>
          <Col xs={24} md={12}>
            <Card className="aboutCard statCard">
              <h3>Built for traders</h3>
              <p>Swift aggregates liquidity and gives you low slippage swaps with a beautiful, fast UI.</p>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card className="aboutCard statCard">
              <h3>Non-custodial</h3>
              <p>You always keep control of your private keys. Connect your wallet and trade on-chain.</p>
            </Card>
          </Col>
        </Row>

        <Row gutter={[24, 24]} style={{ marginTop: 20 }}>
          <Col xs={24} md={8}>
            <Card className="aboutCard statCard">
              <h4>Security</h4>
              <p>Open-source audited smart contracts and best practices.</p>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="aboutCard statCard">
              <h4>Privacy</h4>
              <p>We do not store user funds or private keys.</p>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="aboutCard statCard">
              <h4>Community</h4>
              <p>Join our Discord and GitHub to contribute and get support.</p>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default About;
