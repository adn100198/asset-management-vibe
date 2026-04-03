import React from 'react';
import { Row, Col, Typography } from 'antd';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, Treemap, ReferenceLine, Cell as TCell,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import {
  MOCK_BOND_DURATION, MOCK_ISSUER_TREEMAP, MOCK_COUPON_HISTOGRAM, MOCK_BOND_TYPE,
  MOCK_YTM_VS_BENCHMARK, MOCK_UNREALIZED_PNL, MOCK_ACCRUED_INTEREST,
  MOCK_MTM_TREND, MOCK_MATURITY_PROFILE, MOCK_COUPON_CALENDAR, MOCK_CF_WATERFALL,
} from '../mock/dashboard.mock';

const { Title } = Typography;

interface Props { fundId: string }

// ── Custom Treemap content ─────────────────────────────────────────────────────
const TreemapContent = (props: {
  x?: number; y?: number; width?: number; height?: number;
  name?: string; size?: number; fill?: string;
}) => {
  const { x = 0, y = 0, width = 0, height = 0, name = '', size = 0, fill = '#193665' } = props;
  if (width < 30 || height < 18) return null;
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={fill} stroke="#fff" strokeWidth={2} rx={3} />
      <text x={x + width / 2} y={y + height / 2 - 6} textAnchor="middle" fill="#fff" fontSize={12} fontWeight={600}>{name}</text>
      <text x={x + width / 2} y={y + height / 2 + 10} textAnchor="middle" fill="#fff" fontSize={10}>{size}tỷ</text>
    </g>
  );
};

// ── Waterfall bar shape ────────────────────────────────────────────────────────
const WaterfallBar = (props: {
  x?: number; y?: number; width?: number; height?: number; pnl?: number;
}) => {
  const { x = 0, y = 0, width = 0, height = 0, pnl = 0 } = props;
  return (
    <rect
      x={x} y={pnl >= 0 ? y : y - Math.abs(height)}
      width={width} height={Math.abs(height)}
      fill={pnl >= 0 ? '#52c41a' : '#ff4d4f'}
      rx={2}
    />
  );
};

const sectionTitle = (text: string) => (
  <div style={{ margin: '16px 0 12px', borderLeft: '3px solid #193665', paddingLeft: 10 }}>
    <Title level={5} style={{ margin: 0, color: '#262626' }}>{text}</Title>
  </div>
);

const BondTab: React.FC<Props> = ({ fundId: _ }) => (
  <div style={{ paddingBottom: 24 }}>

    {/* ═══════════════════════════════════════════════════════════════ */}
    {sectionTitle('Danh mục trái phiếu')}

    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* Duration Distribution */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Phân bổ kỳ hạn (Duration)"
          subtitle="Số lượng và giá trị (tỷ ₫) theo bucket"
          data={MOCK_BOND_DURATION as unknown as Record<string, unknown>[]}
          exportFileName="bond_duration"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_BOND_DURATION} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="count" name="Số TP" fill="#193665" radius={[4, 4, 0, 0]} />
              <Bar yAxisId="right" dataKey="value" name="Giá trị (tỷ)" fill="#69b1ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Issuer Concentration Treemap */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Tập trung tổ chức phát hành"
          subtitle="Theo giá trị thị trường (tỷ ₫)"
          data={MOCK_ISSUER_TREEMAP as unknown as Record<string, unknown>[]}
          exportFileName="issuer_treemap"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={MOCK_ISSUER_TREEMAP}
              dataKey="size"
              nameKey="name"
              content={<TreemapContent />}
            />
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* Coupon Rate Histogram */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Phân phối lãi suất coupon"
          subtitle="Số lượng trái phiếu theo dải lãi suất"
          data={MOCK_COUPON_HISTOGRAM as unknown as Record<string, unknown>[]}
          exportFileName="coupon_histogram"
          height={220}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_COUPON_HISTOGRAM} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="range" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => [v, 'Số TP']} />
              <Bar dataKey="count" name="Số TP" fill="#193665" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Bond Type Pie */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Cơ cấu Niêm yết / OTC"
          subtitle="Theo % giá trị danh mục"
          data={MOCK_BOND_TYPE as unknown as Record<string, unknown>[]}
          exportFileName="bond_type_pie"
          height={220}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={MOCK_BOND_TYPE}
                dataKey="value"
                nameKey="name"
                cx="40%"
                cy="50%"
                outerRadius={80}
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {MOCK_BOND_TYPE.map((e) => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    {/* ═══════════════════════════════════════════════════════════════ */}
    {sectionTitle('Hiệu quả đầu tư')}

    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* YTM vs Benchmark */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="YTM danh mục vs Lãi suất chuẩn"
          subtitle="12 tháng qua (%/năm)"
          data={MOCK_YTM_VS_BENCHMARK as unknown as Record<string, unknown>[]}
          exportFileName="ytm_benchmark"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_YTM_VS_BENCHMARK} margin={{ top: 4, right: 24, bottom: 0, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Legend />
              <Line type="monotone" dataKey="portfolio" stroke="#193665" strokeWidth={2} dot={false} name="Danh mục" />
              <Line type="monotone" dataKey="benchmark" stroke="#fa8c16" strokeWidth={2} dot={false} strokeDasharray="5 5" name="Benchmark (TPCP)" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Unrealized PnL by Bond */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Lãi/lỗ chưa thực hiện theo trái phiếu"
          subtitle="Giá trị (tỷ ₫)"
          data={MOCK_UNREALIZED_PNL as unknown as Record<string, unknown>[]}
          exportFileName="unrealized_pnl"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={MOCK_UNREALIZED_PNL}
              layout="vertical"
              margin={{ top: 4, right: 24, bottom: 4, left: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
              <Tooltip formatter={(v: number) => `${v} tỷ ₫`} />
              <ReferenceLine x={0} stroke="#d9d9d9" />
              <Bar dataKey="pnl" name="P&L (tỷ)" radius={[0, 4, 4, 0]}>
                {MOCK_UNREALIZED_PNL.map((entry) => (
                  <TCell key={entry.name} fill={entry.pnl >= 0 ? '#52c41a' : '#ff4d4f'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* Accrued Interest Trend (30 days) */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Xu hướng lãi dồn tích (30 ngày)"
          subtitle="Tổng lãi dồn tích hàng ngày (tỷ ₫)"
          data={MOCK_ACCRUED_INTEREST as unknown as Record<string, unknown>[]}
          exportFileName="accrued_interest"
          height={220}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MOCK_ACCRUED_INTEREST} margin={{ top: 4, right: 16, bottom: 0, left: 4 }}>
              <defs>
                <linearGradient id="gradAccrual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#193665" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#193665" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000_000).toFixed(1)}tỷ`} />
              <Tooltip formatter={(v: number) => `${(v / 1_000_000_000).toFixed(2)} tỷ ₫`} />
              <Area type="monotone" dataKey="value" stroke="#193665" fill="url(#gradAccrual)" strokeWidth={2} name="Lãi dồn tích" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Mark-to-Market Trend */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Xu hướng giá trị MTM"
          subtitle="Tổng giá trị đánh giá theo thị trường (tỷ ₫)"
          data={MOCK_MTM_TREND as unknown as Record<string, unknown>[]}
          exportFileName="mtm_trend"
          height={220}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MOCK_MTM_TREND} margin={{ top: 4, right: 16, bottom: 0, left: 4 }}>
              <defs>
                <linearGradient id="gradMtm" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#52c41a" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#52c41a" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000_000).toFixed(0)}tỷ`} />
              <Tooltip formatter={(v: number) => `${(v / 1_000_000_000).toFixed(0)} tỷ ₫`} />
              <Area type="monotone" dataKey="mtm" stroke="#52c41a" fill="url(#gradMtm)" strokeWidth={2} name="Giá trị MTM" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    {/* ═══════════════════════════════════════════════════════════════ */}
    {sectionTitle('Dòng tiền trái phiếu')}

    {/* Maturity Profile (24 months) */}
    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      <Col span={24}>
        <ChartCard
          title="Hồ sơ đáo hạn (24 tháng)"
          subtitle="Gốc và lãi đáo hạn theo từng tháng (tỷ ₫)"
          data={MOCK_MATURITY_PROFILE as unknown as Record<string, unknown>[]}
          exportFileName="maturity_profile"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_MATURITY_PROFILE} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} interval={1} angle={-45} textAnchor="end" height={46} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="principal" name="Gốc (tỷ)" stackId="a" fill="#193665" />
              <Bar dataKey="interest" name="Lãi (tỷ)" stackId="a" fill="#69b1ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    <Row gutter={[16, 16]}>
      {/* Coupon Payment Calendar */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Lịch trả coupon (12 tháng)"
          subtitle="Tổng tiền lãi nhận được mỗi tháng (tỷ ₫)"
          data={MOCK_COUPON_CALENDAR as unknown as Record<string, unknown>[]}
          exportFileName="coupon_calendar"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_COUPON_CALENDAR} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => `${v} tỷ ₫`} />
              <Bar dataKey="coupon" name="Coupon (tỷ)" fill="#193665" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Cash Flow Waterfall */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Dòng tiền tích lũy (Waterfall)"
          subtitle="Thu vào / Chi ra và số dư (tỷ ₫)"
          data={MOCK_CF_WATERFALL as unknown as Record<string, unknown>[]}
          exportFileName="cf_waterfall"
          height={240}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_CF_WATERFALL} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={46} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number, name: string) => [
                `${v} tỷ ₫`, name === 'running' ? 'Số dư tích lũy' : 'Giá trị',
              ]} />
              <Legend />
              <Bar dataKey="running" name="Số dư" fill="#193665" opacity={0.4} radius={[2, 2, 0, 0]} />
              <Bar dataKey="value" name="Giá trị" radius={[4, 4, 0, 0]}>
                {MOCK_CF_WATERFALL.map((entry) => (
                  <TCell
                    key={entry.name}
                    fill={entry.type === 'in' ? '#52c41a' : entry.type === 'out' ? '#ff4d4f' : '#193665'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>
  </div>
);

export default BondTab;
