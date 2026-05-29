import React from "react";
import { Table, Tag } from "antd";

function History({ history }) {
  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
    },
    {
      title: "From",
      dataIndex: "fromToken",
      key: "fromToken",
    },
    {
      title: "Amount",
      dataIndex: "fromAmount",
      key: "fromAmount",
    },
    {
      title: "To",
      dataIndex: "toToken",
      key: "toToken",
    },
    {
      title: "Amount",
      dataIndex: "toAmount",
      key: "toAmount",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "Success" ? "green" : "volcano"}>{status}</Tag>
      ),
    },
  ];

  return (
    <div className="historyPage">
      <div className="homeTitle">Transaction History</div>
      <Table
        dataSource={history}
        columns={columns}
        pagination={{ pageSize: 8 }}
        className="historyTable"
        rowKey="key"
      />
    </div>
  );
}

export default History;