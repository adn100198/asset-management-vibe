import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Select, Tabs, Typography, Space, Tag } from 'antd';
import {
  AreaChartOutlined, FundOutlined, LineChartOutlined, BankOutlined,
} from '@ant-design/icons';
import OverviewTab from './tabs/OverviewTab';
import BondTab from './tabs/BondTab';
import StockTab from './tabs/StockTab';
import CCTGTab from './tabs/CCTGTab';
import { MOCK_FUNDS, MOCK_KPI } from './mock/dashboard.mock';

const { Title, Text } = Typography;

const FUND_TYPE_COLOR: Record<string, string> = {
  INTERNAL: 'blue',
  DELEGATED: 'orange',
  OPEN_ENDED: 'green',
};
const FUND_TYPE_LABEL: Record<string, string> = {
  INTERNAL: 'Nội bộ',
  DELEGATED: 'Ủy thác',
  OPEN_ENDED: 'Quỹ mở',
};

const TAB_MAP: Record<string, string> = {
  '': 'overview',
  'overview': 'overview',
  'bond': 'bond',
  'stock': 'stock',
  'cctg': 'cctg',
};

const DashboardPage: React.FC = () => {
  const { '*': wildcard = '' } = useParams<{ '*': string }>();
  const navigate = useNavigate();

  const [selectedFundId, setSelectedFundId] = useState('PIF');

  const activeTab = TAB_MAP[wildcard] ?? 'overview';

  const handleTabChange = (key: string) => {
    if (key === 'overview') navigate('/dashboard');
    else navigate(`/dashboard/${key}`);
  };

  const kpi = MOCK_KPI[selectedFundId];
  const fund = MOCK_FUNDS.find((f) => f.id === selectedFundId);

  const tabItems = [
    {
      key: 'overview',
      label: (
        <Space size={6}>
          <AreaChartOutlined />
          Tổng hợp
        </Space>
      ),
      children: <OverviewTab fundId={selectedFundId} />,
    },
    {
      key: 'bond',
      label: (
        <Space size={6}>
          <FundOutlined />
          Trái phiếu
        </Space>
      ),
      children: <BondTab fundId={selectedFundId} />,
    },
    {
      key: 'stock',
      label: (
        <Space size={6}>
          <LineChartOutlined />
          Cổ phiếu
        </Space>
      ),
      children: <StockTab fundId={selectedFundId} />,
    },
    {
      key: 'cctg',
      label: (
        <Space size={6}>
          <BankOutlined />
          CCTG
        </Space>
      ),
      children: <CCTGTab fundId={selectedFundId} />,
    },
  ];

  return (
    <div style={{ padding: '16px 24px', minHeight: '100vh', background: '#f5f5f5' }}>
      {/* ── Header ───────────────────────────────────────────────── */}
      <div
        style={{
          background: '#fff',
          borderRadius: 8,
          padding: '16px 20px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0, lineHeight: '28px' }}>
            Dashboard Đầu tư — PVI AM
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Tổng quan danh mục đầu tư · Cập nhật: 02/04/2026 
          </Text>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Compliance badge */}
          {kpi && kpi.complianceAlerts > 0 && (
            <Tag color="red" style={{ fontSize: 12 }}>
              ⚠ {kpi.complianceAlerts} cảnh báo tuân thủ
            </Tag>
          )}

          {/* Fund Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 13, whiteSpace: 'nowrap' }}>Quỹ:</Text>
            <Select
              value={selectedFundId}
              onChange={setSelectedFundId}
              style={{ width: 260 }}
              options={MOCK_FUNDS.map((f) => ({
                value: f.id,
                label: (
                  <Space size={6}>
                    <Tag
                      color={FUND_TYPE_COLOR[f.type] ?? 'default'}
                      style={{ margin: 0, fontSize: 11 }}
                    >
                      {FUND_TYPE_LABEL[f.type] ?? f.type}
                    </Tag>
                    {f.name}
                  </Space>
                ),
              }))}
            />
          </div>

          {fund && (
            <Tag color={FUND_TYPE_COLOR[fund.type] ?? 'default'} style={{ fontSize: 12 }}>
              {FUND_TYPE_LABEL[fund.type] ?? fund.type}
            </Tag>
          )}
        </div>
      </div>

      {/* ── Tab Navigation + Content ──────────────────────────────── */}
      <div
        style={{
          background: '#fff',
          borderRadius: 8,
          padding: '0 20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          size="large"
          tabBarStyle={{ marginBottom: 0, borderBottom: '1px solid #f0f0f0' }}
          destroyInactiveTabPane={false}
        />
      </div>
    </div>
  );
};

export default DashboardPage;
