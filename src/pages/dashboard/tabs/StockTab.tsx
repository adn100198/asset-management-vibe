import React from 'react';
import { Row, Col } from 'antd';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, ScatterChart, Scatter, ReferenceLine, ZAxis,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import {
  MOCK_STOCK_PERFORMANCE, MOCK_SECTOR_ALLOCATION, MOCK_STOCK_HOLDINGS,
  MOCK_DAILY_PNL, MOCK_BETA_SCATTER,
} from '../mock/dashboard.mock';

interface Props { fundId: string }

// Custom scatter dot with ticker label
const BetaDot = (props: { cx?: number; cy?: number; payload?: { name: string } }) => {
  const { cx = 0, cy = 0, payload } = props;
  return (
    <g>
      <circle cx={cx} cy={cy} r={6} fill="#193665" opacity={0.8} />
      <text x={cx + 8} y={cy + 4} fontSize={10} fill="#595959">{payload?.name}</text>
    </g>
  );
};

const StockTab: React.FC<Props> = ({ fundId: _ }) => (
  <div style={{ paddingBottom: 24 }}>
    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* Portfolio vs VN-Index */}
      <Col xs={24} lg={14}>
        <ChartCard
          title="Hiệu quả danh mục vs VN-Index"
          subtitle="Chỉ số hoá về 100 (12 tháng)"
          data={MOCK_STOCK_PERFORMANCE as unknown as Record<string, unknown>[]}
          exportFileName="stock_performance"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_STOCK_PERFORMANCE} margin={{ top: 8, right: 24, bottom: 0, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip formatter={(v: number) => `${v.toFixed(2)}`} />
              <Legend />
              <ReferenceLine y={100} stroke="#d9d9d9" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="portfolio" stroke="#193665" strokeWidth={2} dot={false} name="Danh mục" />
              <Line type="monotone" dataKey="vnindex" stroke="#fa8c16" strokeWidth={2} dot={false} name="VN-Index" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Sector Allocation Donut */}
      <Col xs={24} lg={10}>
        <ChartCard
          title="Phân bổ ngành"
          subtitle="Theo % giá trị danh mục cổ phiếu"
          data={MOCK_SECTOR_ALLOCATION as unknown as Record<string, unknown>[]}
          exportFileName="sector_allocation"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={MOCK_SECTOR_ALLOCATION}
                dataKey="value"
                nameKey="name"
                cx="40%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                {MOCK_SECTOR_ALLOCATION.map((e) => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* Top Holdings by Value */}
      <Col xs={24} lg={10}>
        <ChartCard
          title="Top khoản đầu tư cổ phiếu"
          subtitle="Theo giá trị thị trường (tỷ ₫)"
          data={MOCK_STOCK_HOLDINGS as unknown as Record<string, unknown>[]}
          exportFileName="stock_holdings"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={MOCK_STOCK_HOLDINGS}
              layout="vertical"
              margin={{ top: 4, right: 24, bottom: 4, left: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fontWeight: 600 }} width={50} />
              <Tooltip formatter={(v: number) => `${v} tỷ ₫`} />
              <Bar dataKey="value" name="Giá trị (tỷ)" fill="#fa8c16" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Daily P&L */}
      <Col xs={24} lg={14}>
        <ChartCard
          title="Lãi/lỗ hàng ngày (tháng 3/2026)"
          subtitle="P&L tỷ ₫ mỗi phiên"
          data={MOCK_DAILY_PNL as unknown as Record<string, unknown>[]}
          exportFileName="daily_pnl"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_DAILY_PNL} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={2} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => `${v > 0 ? '+' : ''}${v} tỷ ₫`} />
              <ReferenceLine y={0} stroke="#d9d9d9" />
              <Bar dataKey="pnl" name="P&L (tỷ)" radius={[3, 3, 0, 0]}>
                {MOCK_DAILY_PNL.map((entry, i) => (
                  <Cell key={i} fill={entry.pnl >= 0 ? '#52c41a' : '#ff4d4f'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    {/* Beta Scatter Plot */}
    <Row gutter={[16, 16]}>
      <Col span={24}>
        <ChartCard
          title="Biều đồ Beta — Trọng số danh mục"
          subtitle="x = Beta so với VN-Index | y = Tỷ trọng (%)"
          data={MOCK_BETA_SCATTER as unknown as Record<string, unknown>[]}
          exportFileName="beta_scatter"
          height={280}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 16, right: 32, bottom: 16, left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                type="number"
                dataKey="beta"
                name="Beta"
                tick={{ fontSize: 11 }}
                label={{ value: 'Beta', position: 'insideBottom', offset: -4, fontSize: 12 }}
                domain={[0.3, 1.6]}
              />
              <YAxis
                type="number"
                dataKey="weight"
                name="Tỷ trọng"
                tick={{ fontSize: 11 }}
                label={{ value: 'Tỷ trọng (%)', angle: -90, position: 'insideLeft', fontSize: 12 }}
              />
              <ZAxis range={[60, 60]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => {
                  if (!payload?.length) return null;
                  const d = payload[0].payload as { name: string; beta: number; weight: number };
                  return (
                    <div style={{ background: '#fff', border: '1px solid #d9d9d9', padding: '6px 10px', borderRadius: 6, fontSize: 12 }}>
                      <div style={{ fontWeight: 600 }}>{d.name}</div>
                      <div>Beta: {d.beta}</div>
                      <div>Tỷ trọng: {d.weight}%</div>
                    </div>
                  );
                }}
              />
              <ReferenceLine x={1} stroke="#ff4d4f" strokeDasharray="4 4" label={{ value: 'β=1', fontSize: 11, fill: '#ff4d4f' }} />
              <Scatter
                data={MOCK_BETA_SCATTER}
                fill="#193665"
                opacity={0.8}
                shape={<BetaDot />}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>
  </div>
);

export default StockTab;
