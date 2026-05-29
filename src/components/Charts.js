import React, { useState } from "react";
import { Card, Statistic, Row, Col, Radio } from "antd";
import { ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";

function Charts() {
  const [range, setRange] = useState('1D');

  const handleRangeChange = (e) => {
    setRange(e.target.value);
  };

  const selector = (
    <Radio.Group value={range} onChange={handleRangeChange} size="small" className="rangeSelector">
      <Radio.Button value="1D">1D</Radio.Button>
      <Radio.Button value="1W">1W</Radio.Button>
      <Radio.Button value="1M">1M</Radio.Button>
    </Radio.Group>
  );

  // Mock data for the line chart path
  const lineData = "M0,80 Q50,20 100,60 T200,30 T300,70 T400,10";

  return (
    <div className="chartsPage">
      <div className="homeTitle">Market Analytics & Portfolio</div>
      
      <Row gutter={[16, 16]} className="statsRow">
        <Col xs={24} sm={12} md={8}>
          <Card className="statCard">
            <Statistic
              title="Global Market Cap"
              value={2.41}
              precision={2}
              suffix="T"
              prefix="$"
              valueStyle={{ color: '#5981F3' }}
            />
            <div className="statTrend up"><ArrowUpOutlined /> 1.2%</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Card className="statCard">
            <Statistic
              title="24h Volume"
              value={84.2}
              precision={1}
              suffix="B"
              prefix="$"
              valueStyle={{ color: '#5981F3' }}
            />
            <div className="statTrend down"><ArrowDownOutlined /> 4.5%</div>
          </Card>
        </Col>
        <Col xs={24} sm={24} md={8}>
          <Card className="statCard">
            <Statistic
              title="Total Value Locked"
              value={12.8}
              precision={2}
              suffix="B"
              prefix="$"
              valueStyle={{ color: '#5981F3' }}
            />
            <div className="statTrend up"><ArrowUpOutlined /> 0.8%</div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '20px' }}>
        <Col xs={24} lg={16}>
          <Card title="Market Performance" extra={selector} className="chartCard">
            <div className="chartPlaceholder">
              <svg viewBox="0 0 400 100" className="lineChart" preserveAspectRatio="none">
                <path
                  d={lineData}
                  fill="none"
                  stroke="#5981F3"
                  strokeWidth="3"
                />
              </svg>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Portfolio Growth" className="chartCard">
            <Statistic
              value={15.28}
              precision={2}
              valueStyle={{ color: '#3f8600' }}
              prefix={<ArrowUpOutlined />}
              suffix="%"
            />
            <p style={{ color: '#51586f', marginTop: '10px' }}>Your assets have outperformed the market by 4.2% this month.</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default Charts;