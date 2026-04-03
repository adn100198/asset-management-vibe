import React, { useRef } from 'react';
import { Card, Skeleton, Empty, Button, Dropdown } from 'antd';
import { DownloadOutlined, MoreOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import html2canvas from 'html2canvas';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  asOf?: string;
  loading?: boolean;
  /** Pass the chart's data array – used to decide empty state & for CSV export */
  data?: Record<string, unknown>[];
  exportFileName?: string;
  height?: number;
  children?: React.ReactNode;
  extra?: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  asOf = '02/04/2026',
  loading = false,
  data,
  exportFileName,
  height = 280,
  children,
  extra,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleExportPng = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 2 });
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${exportFileName ?? title}.png`;
      link.href = url;
      link.click();
    } catch (_) {
      // silent
    }
  };

  const handleExportCsv = () => {
    if (!data?.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row =>
      Object.values(row)
        .map(v => (typeof v === 'string' && v.includes(',') ? `"${v}"` : v))
        .join(',')
    ).join('\n');
    const csv = '\uFEFF' + headers + '\n' + rows;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${exportFileName ?? title}.csv`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const menuItems: MenuProps['items'] = [
    { key: 'png', label: 'Xuất ảnh PNG', icon: <DownloadOutlined />, onClick: handleExportPng },
    { key: 'csv', label: 'Xuất dữ liệu CSV', icon: <DownloadOutlined />, onClick: handleExportCsv, disabled: !data?.length },
  ];

  const isEmpty = !loading && (!data || data.length === 0) && !children;

  const cardTitle = (
    <div>
      <div style={{ fontWeight: 600, fontSize: 14, lineHeight: '22px' }}>{title}</div>
      {subtitle && <div style={{ fontWeight: 400, fontSize: 12, color: '#8c8c8c' }}>{subtitle}</div>}
    </div>
  );

  const cardExtra = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {asOf && <span style={{ fontSize: 12, color: '#8c8c8c' }}>Tại {asOf}</span>}
      {extra}
      <Dropdown menu={{ items: menuItems }} trigger={['click']}>
        <Button type="text" size="small" icon={<MoreOutlined />} />
      </Dropdown>
    </div>
  );

  return (
    <div ref={cardRef}>
      <Card
        title={cardTitle}
        extra={cardExtra}
        size="small"
        styles={{ body: { padding: '12px 16px' } }}
      >
        {loading ? (
          <Skeleton active paragraph={{ rows: 5 }} style={{ height }} />
        ) : isEmpty ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Không có dữ liệu"
            style={{ height, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
          />
        ) : (
          <div style={{ height }}>
            {children}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ChartCard;
