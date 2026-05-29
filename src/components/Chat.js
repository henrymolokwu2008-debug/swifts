import React, { useState } from 'react';
import { Card, Row, Col, List, Avatar, Input, Button } from 'antd';
import logo from '../moralis-logo.svg';

function Chat() {
  const [recent, setRecent] = useState([
    {id:1, user: 'Alice', text: 'Anyone watching ETH price?', time: '2m'},
    {id:2, user: 'Bob', text: 'Yes — looks bullish on 1h', time: '1m'},
  ]);
  const [trending] = useState([
    {id: 't1', topic: 'ETH', mentions: 120},
    {id: 't2', topic: 'BTC', mentions: 98},
    {id: 't3', topic: 'Perps', mentions: 52},
    {id: 't4', topic: 'Airdrops', mentions: 44},
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input) return;
    setRecent((r) => [{ id: Date.now(), user: 'You', text: input, time: 'now' }, ...r]);
    setInput('');
  };

  return (
    <div className="mainWindow">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
        <img src={logo} alt="Swift" style={{ width: 64, marginRight: 12 }} />
        <div style={{ textAlign: 'left' }}>
          <h2 style={{ margin: 0 }}>Community Chat</h2>
          <div style={{ color: '#9aa4c3' }}>Trending topics and recent messages</div>
        </div>
      </div>

      <Row gutter={[16,16]} justify="center">
        <Col xs={24} md={6}>
          <Card className="statCard">
            <h3>Trending</h3>
            <List
              dataSource={trending}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar style={{ backgroundColor: '#5981F3' }}>{item.topic[0]}</Avatar>}
                    title={item.topic}
                    description={`${item.mentions} mentions`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card className="statCard">
            <h3>Recent</h3>
            <List
              dataSource={recent}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar>{item.user[0]}</Avatar>}
                    title={<span style={{ color: 'white' }}>{item.user} <span style={{ color: '#9aa4c3', fontSize: 12, marginLeft: 8 }}>{item.time}</span></span>}
                    description={<span style={{ color: '#9aa4c3' }}>{item.text}</span>}
                  />
                </List.Item>
              )}
            />

            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Write a message" onPressEnter={sendMessage} />
              <Button type="primary" onClick={sendMessage}>Send</Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={6}>
          <Card className="statCard">
            <h3>Rules</h3>
            <ol style={{ color: '#9aa4c3' }}>
              <li>No spam</li>
              <li>Be respectful</li>
              <li>No financial advice</li>
            </ol>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Chat;
