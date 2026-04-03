import React from 'react';
import { Row, Col, Statistic, Badge } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined, WarningOutlined } from '@ant-design/icons';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import {
  MOCK_KPI, MOCK_ALLOCATION, MOCK_NAV_HISTORY, MOCK_TOP_HOLDINGS, MOCK_CASH_FLOW,
} from '../mock/dashboard.mock';

interface Props { fundId: string }

const fmtBillion = (v: number) => `${(v / 1_000_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 0 })} tỷ`;
const fmtUnit = (v: number) => v.toLocaleString('vi-VN');

const OverviewTab: React.FC<Props> = ({ fundId }) => {
  const kpi = MOCK_KPI[fundId] ?? MOCK_KPI['PIF'];
  const alloc = MOCK_ALLOCATION[fundId] ?? [];
  const navHistory = MOCK_NAV_HISTORY[fundId] ?? [];
  const topHoldings = MOCK_TOP_HOLDINGS[fundId] ?? [];
  const cashFlow = MOCK_CASH_FLOW;

  return (
    <div style={{ padding: '0 0 24px' }}>
      {/* ── KPI Cards ────────────────────────────────────────────── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {/* 1. Tổng AUM */}
        <Col xs={24} sm={12} lg={6}>
          <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: '20px 24px' }}>
            <Statistic
              title="Tổng AUM"
              value={fmtBillion(kpi.totalAUM)}
              suffix="VND"
              valueStyle={{ fontSize: 22, fontWeight: 700 }}
            />
            <div style={{ marginTop: 8, color: kpi.aumChangePct >= 0 ? '#52c41a' : '#ff4d4f', fontSize: 13 }}>
              {kpi.aumChangePct >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              {' '}{Math.abs(kpi.aumChangePct)}% so với hôm qua
            </div>
          </div>
        </Col>

        {/* 2. NAV hôm nay */}
        <Col xs={24} sm={12} lg={6}>
          <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: '20px 24px' }}>
            <Statistic
              title="NAV hôm nay"
              value={fmtUnit(kpi.navPerUnit)}
              suffix="₫/CCQ"
              valueStyle={{ fontSize: 22, fontWeight: 700 }}
            />
            <div style={{ marginTop: 8, color: kpi.navChangePct >= 0 ? '#52c41a' : '#ff4d4f', fontSize: 13 }}>
              {kpi.navChangePct >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
              {' '}{Math.abs(kpi.navChangePct)}% vs hôm qua
            </div>
          </div>
        </Col>

        {/* 3. YTD Return */}
        <Col xs={24} sm={12} lg={6}>
          <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: '20px 24px' }}>
            <Statistic
              title="Tỷ suất YTD"
              value={kpi.ytdReturn}
              precision={2}
              suffix="%"
              valueStyle={{
                fontSize: 22, fontWeight: 700,
                color: kpi.ytdReturn >= 0 ? '#52c41a' : '#ff4d4f',
              }}
              prefix={kpi.ytdReturn >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
            />
            <div style={{ marginTop: 8, color: '#8c8c8c', fontSize: 13 }}>Từ đầu năm 2026</div>
          </div>
        </Col>

        {/* 4. Compliance Alerts */}
        <Col xs={24} sm={12} lg={6}>
          <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, padding: '20px 24px' }}>
            <Statistic
              title="Cảnh báo tuân thủ"
              value={kpi.complianceAlerts}
              valueStyle={{
                fontSize: 22, fontWeight: 700,
                color: kpi.complianceAlerts > 0 ? '#ff4d4f' : '#52c41a',
              }}
              prefix={kpi.complianceAlerts > 0 ? <Badge count={kpi.complianceAlerts} color="red" /> : undefined}
            />
            <div style={{ marginTop: 8, color: kpi.complianceAlerts > 0 ? '#ff4d4f' : '#8c8c8c', fontSize: 13 }}>
              {kpi.complianceAlerts > 0
                ? <><WarningOutlined /> Cần xử lý ngay</>
                : 'Tuân thủ đầy đủ'}
            </div>
          </div>
        </Col>
      </Row>

      {/* ── Charts Row 1 ─────────────────────────────────────────── */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {/* Asset Allocation Pie */}
        <Col xs={24} lg={10}>
          <ChartCard
            title="Phân bổ tài sản"
            subtitle="Theo % NAV"
            data={alloc as unknown as Record<string, unknown>[]}
            exportFileName={`allocation_${fundId}`}
            height={260}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={alloc}
                  dataKey="value"
                  nameKey="name"
                  cx="40%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }) => `${value}%`}
                >
                  {alloc.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>

        {/* NAV History Line Chart */}
        <Col xs={24} lg={14}>
          <ChartCard
            title="Lịch sử NAV (12 tháng)"
            subtitle="NAV/CCQ (₫) và Tổng NAV (tỷ)"
            data={navHistory as unknown as Record<string, unknown>[]}
            exportFileName={`nav_history_${fundId}`}
            height={260}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={navHistory} margin={{ top: 8, right: 24, bottom: 0, left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000_000).toFixed(0)}tỷ`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={(v) => `${v.toLocaleString('vi-VN')}`} />
                <Tooltip
                  formatter={(value: number, name: string) =>
                    name === 'nav'
                      ? [`${(value / 1_000_000_000).toFixed(0)} tỷ ₫`, 'Tổng NAV']
                      : [`${value.toLocaleString('vi-VN')} ₫`, 'NAV/CCQ']
                  }
                />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="nav" stroke="#193665" strokeWidth={2} dot={false} name="Tổng NAV" />
                <Line yAxisId="right" type="monotone" dataKey="navPerUnit" stroke="#fa8c16" strokeWidth={2} dot={false} name="NAV/CCQ" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>
      </Row>

      {/* ── Charts Row 2 ─────────────────────────────────────────── */}
      <Row gutter={[16, 16]}>
        {/* Top 10 Holdings Bar */}
        <Col xs={24} lg={14}>
          <ChartCard
            title="Top 10 khoản đầu tư"
            subtitle="Theo giá trị thị trường (tỷ ₫)"
            data={topHoldings as unknown as Record<string, unknown>[]}
            exportFileName={`top_holdings_${fundId}`}
            height={280}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topHoldings}
                layout="vertical"
                margin={{ top: 4, right: 32, bottom: 4, left: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v / 1_000_000_000).toFixed(0)}`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={115} />
                <Tooltip formatter={(v: number) => `${(v / 1_000_000_000).toFixed(0)} tỷ ₫`} />
                <Bar dataKey="value" name="Giá trị" radius={[0, 4, 4, 0]}>
                  {topHoldings.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.type === 'Trái phiếu' ? '#193665' : entry.type === 'CCTG' ? '#52c41a' : '#fa8c16'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>

        {/* Cash Flow Projection */}
        <Col xs={24} lg={10}>
          <ChartCard
            title="Dự kiến dòng tiền (6 tháng)"
            subtitle="Thu vào (tỷ ₫) / Chi ra (tỷ ₫)"
            data={cashFlow as unknown as Record<string, unknown>[]}
            exportFileName="cash_flow_projection"
            height={280}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cashFlow} margin={{ top: 8, right: 16, bottom: 0, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v: number, name: string) => [
                    `${Math.abs(v)} tỷ ₫`,
                    name === 'inflow' ? 'Thu vào' : 'Chi ra',
                  ]}
                />
                <Legend formatter={(v) => v === 'inflow' ? 'Thu vào' : 'Chi ra'} />
                <Bar dataKey="inflow" name="inflow" fill="#52c41a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outflow" name="outflow" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </Col>
      </Row>
    </div>
  );
};

export default OverviewTab;
