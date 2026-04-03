import React, { useMemo } from 'react';
import { Drawer, List, Tag, Typography, Space, Badge, Button, Empty, Progress } from 'antd';
import { BellOutlined, CalendarOutlined, WarningOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { MOCK_BONDS } from '../../pages/portfolio/mock/portfolio.mock';

const { Text } = Typography;

interface MaturityEvent {
  id: string;
  type: 'BOND' | 'CCTG';
  code: string;
  name: string;
  maturityDate: string;
  daysLeft: number;
  fund: string;
  marketValue: number;
  couponRate?: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export const MaturityAlertDrawer: React.FC<Props> = ({ open, onClose }) => {
  const now = new Date();

  const events = useMemo<MaturityEvent[]>(() => {
    const bonds = MOCK_BONDS.map(b => {
      const mat = new Date(b.maturityDate);
      const daysLeft = Math.floor((mat.getTime() - now.getTime()) / 86400000);
      return {
        id: b.code,
        type: 'BOND' as const,
        code: b.code,
        name: b.issuer,
        maturityDate: b.maturityDate,
        daysLeft,
        fund: 'PIF',
        marketValue: b.marketValue,
        couponRate: b.couponRate,
      };
    });

    // Add a few fake CCTG maturities
    const cctgEvents: MaturityEvent[] = [
      { id: 'CCTG-BIDV-001', type: 'CCTG', code: 'CCTG-BIDV-001', name: 'Chứng chỉ tiền gửi BIDV', maturityDate: '2026-04-30', daysLeft: Math.floor((new Date('2026-04-30').getTime() - now.getTime()) / 86400000), fund: 'PIF', marketValue: 200_000_000_000 },
      { id: 'CCTG-VPB-001', type: 'CCTG', code: 'CCTG-VPB-001', name: 'Chứng chỉ tiền gửi VPBank', maturityDate: '2026-05-15', daysLeft: Math.floor((new Date('2026-05-15').getTime() - now.getTime()) / 86400000), fund: 'POF', marketValue: 150_000_000_000 },
      { id: 'CCTG-TCB-001', type: 'CCTG', code: 'CCTG-TCB-001', name: 'Chứng chỉ tiền gửi Techcombank', maturityDate: '2026-06-30', daysLeft: Math.floor((new Date('2026-06-30').getTime() - now.getTime()) / 86400000), fund: 'GTF', marketValue: 100_000_000_000 },
    ];

    return [...bonds, ...cctgEvents]
      .filter(e => e.daysLeft >= 0 && e.daysLeft <= 180)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, []);

  const urgentCount = events.filter(e => e.daysLeft <= 30).length;
  const warningCount = events.filter(e => e.daysLeft > 30 && e.daysLeft <= 60).length;

  const getUrgencyColor = (days: number) => {
    if (days <= 30) return '#ff4d4f';
    if (days <= 60) return '#fa8c16';
    return '#52c41a';
  };

  const getUrgencyLabel = (days: number) => {
    if (days <= 30) return { color: 'error' as const, text: 'Khẩn cấp' };
    if (days <= 60) return { color: 'warning' as const, text: 'Cần chú ý' };
    return { color: 'success' as const, text: 'Theo dõi' };
  };

  return (
    <Drawer
      title={
        <Space>
          <BellOutlined />
          Cảnh báo Đáo hạn
          {urgentCount > 0 && <Badge count={urgentCount} style={{ backgroundColor: '#ff4d4f' }} />}
        </Space>
      }
      open={open}
      onClose={onClose}
      width={480}
    >
      {/* Summary */}
      <div style={{ marginBottom: 16, display: 'flex', gap: 12 }}>
        <div style={{ flex: 1, background: '#fff1f0', border: '1px solid #ffccc7', borderRadius: 6, padding: '8px 12px', textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#ff4d4f' }}>{urgentCount}</div>
          <div style={{ fontSize: 11, color: '#666' }}>Trong 30 ngày</div>
        </div>
        <div style={{ flex: 1, background: '#fff7e6', border: '1px solid #ffd591', borderRadius: 6, padding: '8px 12px', textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#fa8c16' }}>{warningCount}</div>
          <div style={{ fontSize: 11, color: '#666' }}>31–60 ngày</div>
        </div>
        <div style={{ flex: 1, background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6, padding: '8px 12px', textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#52c41a' }}>{events.length - urgentCount - warningCount}</div>
          <div style={{ fontSize: 11, color: '#666' }}>61–180 ngày</div>
        </div>
      </div>

      {events.length === 0 ? (
        <Empty description="Không có đáo hạn trong 6 tháng tới" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <List
          dataSource={events}
          renderItem={item => {
            const urgency = getUrgencyLabel(item.daysLeft);
            const progressPct = Math.max(0, Math.min(100, ((180 - item.daysLeft) / 180) * 100));
            return (
              <List.Item style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <Space>
                      <Tag color={item.type === 'BOND' ? 'blue' : 'cyan'} style={{ fontSize: 10 }}>{item.type}</Tag>
                      <Text strong style={{ fontSize: 13 }}>{item.code}</Text>
                      <Tag color="geekblue" style={{ fontSize: 10 }}>{item.fund}</Tag>
                    </Space>
                    <Tag color={urgency.color} icon={item.daysLeft <= 30 ? <WarningOutlined /> : item.daysLeft > 90 ? <CheckCircleOutlined /> : <CalendarOutlined />}>
                      {urgency.text}
                    </Tag>
                  </div>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>{item.name}</Text>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <Space>
                      <CalendarOutlined style={{ color: getUrgencyColor(item.daysLeft) }} />
                      <Text>Đáo hạn: <Text strong style={{ color: getUrgencyColor(item.daysLeft) }}>{new Date(item.maturityDate).toLocaleDateString('vi-VN')}</Text></Text>
                    </Space>
                    <Text><Text strong style={{ color: getUrgencyColor(item.daysLeft) }}>{item.daysLeft}</Text> ngày còn lại</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#888', marginBottom: 6 }}>
                    <span>Giá trị thị trường: <Text strong>{(item.marketValue / 1e9).toFixed(1)} tỷ ₫</Text></span>
                    {item.couponRate && <span>Lãi suất: <Text strong>{(item.couponRate * 100).toFixed(2)}%</Text></span>}
                  </div>
                  <Progress
                    percent={progressPct}
                    strokeColor={getUrgencyColor(item.daysLeft)}
                    showInfo={false}
                    size="small"
                    trailColor="#f0f0f0"
                  />
                </div>
              </List.Item>
            );
          }}
        />
      )}

      <div style={{ marginTop: 16, textAlign: 'center' }}>
        <Button type="link" onClick={() => { onClose(); window.location.href = '/portfolio/fixed-income'; }}>
          Xem toàn bộ lịch đáo hạn →
        </Button>
      </div>
    </Drawer>
  );
};
