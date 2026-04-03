import React from 'react';
import { Drawer, Descriptions, Tag, Table, Typography, Space, Divider } from 'antd';
import type { TableColumnsType } from 'antd';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer,
} from 'recharts';
import type { Shareholder } from '../../../types/shareholder';
import { buildMonthlyHistory, buildTxHistory } from './shareholder.mock';

const { Text, Title } = Typography;

interface Props {
  shareholder: Shareholder | null;
  open: boolean;
  onClose: () => void;
}

const ShareholderDetailDrawer: React.FC<Props> = ({ shareholder: sh, open, onClose }) => {
  if (!sh) return null;

  const history = buildMonthlyHistory(sh);
  const txs     = buildTxHistory(sh);

  const txCols: TableColumnsType<typeof txs[0]> = [
    { title: 'Ngày',    dataIndex: 'date',       width: 100 },
    { title: 'Loại GD', dataIndex: 'type',        width: 80,
      render: v => <Tag color={v === 'Mua' ? 'success' : v === 'Bán' ? 'error' : 'blue'}>{v}</Tag> },
    { title: 'Số CCQ',  dataIndex: 'units',       align: 'right', width: 110,
      render: v => <Text style={{ color: v < 0 ? '#E32026' : v > 0 ? '#52c41a' : '#888' }}>{v !== 0 ? v.toLocaleString('vi-VN') : '—'}</Text> },
    { title: 'NAV/CCQ', dataIndex: 'navPerUnit',  align: 'right', width: 100,
      render: v => v.toLocaleString('vi-VN') + ' ₫' },
    { title: 'Giá trị', dataIndex: 'value',       align: 'right',
      render: v => <Text strong style={{ color: v < 0 ? '#E32026' : '#52c41a' }}>{(v / 1e9).toFixed(2)} tỷ</Text> },
  ];

  const statusColor = sh.status === 'ACTIVE' ? 'success' : sh.status === 'REDEEMED' ? 'error' : 'warning';
  const statusLabel = sh.status === 'ACTIVE' ? 'Đang nắm giữ' : sh.status === 'REDEEMED' ? 'Đã rút' : 'Rút một phần';

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        <Space>
          <Title level={5} style={{ margin: 0 }}>{sh.shareholderName}</Title>
          <Tag color={statusColor}>{statusLabel}</Tag>
        </Space>
      }
      width={600}
      styles={{ body: { padding: '16px 24px' } }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size={16}>
        {/* Basic info */}
        <Descriptions size="small" bordered column={2} labelStyle={{ fontSize: 12 }} contentStyle={{ fontSize: 12 }}>
          <Descriptions.Item label="Mã cổ đông" span={1}><Text code>{sh.shareholderId}</Text></Descriptions.Item>
          <Descriptions.Item label="Loại" span={1}>
            <Tag color={sh.shareholderType === 'ORGANIZATION' ? 'blue' : 'default'}>
              {sh.shareholderType === 'ORGANIZATION' ? 'Tổ chức' : 'Cá nhân'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="CCCD/MST" span={1}>{sh.idNumber}</Descriptions.Item>
          <Descriptions.Item label="Ngày đăng ký" span={1}>{sh.subscriptionDate}</Descriptions.Item>
          <Descriptions.Item label="Địa chỉ" span={2}>{sh.address}</Descriptions.Item>
          <Descriptions.Item label="Số CCQ" span={1}>
            <Text strong style={{ color: '#193665' }}>{sh.unitsHeld.toLocaleString('vi-VN')}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="% Sở hữu" span={1}>
            <Text strong>{sh.ownershipPercent.toFixed(4)}%</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Giá trị NAV" span={2}>
            <Text strong style={{ color: '#193665', fontSize: 15 }}>{(sh.navValue / 1e9).toFixed(3)} tỷ ₫</Text>
          </Descriptions.Item>
        </Descriptions>

        {/* Monthly CCQ holding trend */}
        <div>
          <Text strong style={{ fontSize: 13 }}>Biến động số CCQ (8 tháng gần nhất)</Text>
          <ResponsiveContainer width="100%" height={140} style={{ marginTop: 8 }}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1e6).toFixed(1)}M`} />
              <ReTooltip formatter={(v: number) => [v.toLocaleString('vi-VN') + ' CCQ']} />
              <Line type="monotone" dataKey="units" stroke="#193665" strokeWidth={2} dot={{ r: 3 }} name="Số CCQ" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <Divider style={{ margin: '4px 0' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>Lịch sử giao dịch</Text>
        </Divider>

        <Table size="small" dataSource={txs} columns={txCols} pagination={false}
          rowKey={(_, i) => String(i)} />
      </Space>
    </Drawer>
  );
};

export default ShareholderDetailDrawer;
