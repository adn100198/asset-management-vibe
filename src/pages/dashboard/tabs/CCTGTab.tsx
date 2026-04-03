import React from 'react';
import { Row, Col } from 'antd';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, ComposedChart, Line,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import {
  MOCK_CCTG_MATURITY, MOCK_BANK_CONCENTRATION, MOCK_INTEREST_RATE, MOCK_CCTG_LIQUIDITY,
} from '../mock/dashboard.mock';

interface Props { fundId: string }

const CCTGTab: React.FC<Props> = ({ fundId: _ }) => (
  <div style={{ paddingBottom: 24 }}>
    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
      {/* Maturity Profile by Month */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Hồ sơ đáo hạn CCTG (12 tháng)"
          subtitle="Giá trị CCTG đáo hạn theo tháng (tỷ ₫)"
          data={MOCK_CCTG_MATURITY as unknown as Record<string, unknown>[]}
          exportFileName="cctg_maturity"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_CCTG_MATURITY} margin={{ top: 4, right: 16, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: number) => `${v} tỷ ₫`} />
              <Bar dataKey="amount" name="Giá trị đáo hạn (tỷ)" fill="#52c41a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Bank Concentration Pie */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Tập trung theo ngân hàng"
          subtitle="Tỷ lệ % theo giá trị gửi"
          data={MOCK_BANK_CONCENTRATION as unknown as Record<string, unknown>[]}
          exportFileName="bank_concentration"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={MOCK_BANK_CONCENTRATION}
                dataKey="value"
                nameKey="name"
                cx="40%"
                cy="50%"
                outerRadius={90}
                label={({ name, value }) => `${value}%`}
              >
                {MOCK_BANK_CONCENTRATION.map((e) => <Cell key={e.name} fill={e.color} />)}
              </Pie>
              <Tooltip
                formatter={(v: number, _name: string, props) => [
                  `${v}% — ${props.payload?.amount} tỷ ₫`,
                  props.payload?.name,
                ]}
              />
              <Legend layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>

    <Row gutter={[16, 16]}>
      {/* Interest Rate Comparison */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="So sánh lãi suất gửi vs chuẩn"
          subtitle="Lãi suất (%/năm) so với lãi suất chuẩn 12T"
          data={MOCK_INTEREST_RATE as unknown as Record<string, unknown>[]}
          exportFileName="interest_rate_comparison"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={MOCK_INTEREST_RATE}
              layout="vertical"
              margin={{ top: 4, right: 40, bottom: 4, left: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11 }}
                domain={[4, 7]}
                tickFormatter={(v) => `${v}%`}
              />
              <YAxis type="category" dataKey="bank" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <Legend />
              <Bar dataKey="rate" name="Lãi suất gửi" fill="#52c41a" radius={[0, 4, 4, 0]} />
              <Bar dataKey="benchmark" name="Lãi suất chuẩn" fill="#d9d9d9" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>

      {/* Liquidity Timeline */}
      <Col xs={24} lg={12}>
        <ChartCard
          title="Thanh khoản theo thời gian"
          subtitle="Giá trị đáo hạn (cột) và tích lũy (đường) — tỷ ₫"
          data={MOCK_CCTG_LIQUIDITY as unknown as Record<string, unknown>[]}
          exportFileName="cctg_liquidity"
          height={260}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={MOCK_CCTG_LIQUIDITY} margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="amount" name="Đáo hạn (tỷ)" fill="#52c41a" radius={[4, 4, 0, 0]} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cumulative"
                stroke="#193665"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Tích lũy (tỷ)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartCard>
      </Col>
    </Row>
  </div>
);

export default CCTGTab;
