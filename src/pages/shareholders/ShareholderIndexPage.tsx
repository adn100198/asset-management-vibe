import { useNavigate, useParams } from 'react-router-dom';
import { Tabs } from 'antd';
import ShareholderDashboardPage from '../fund-accounting/shareholders/ShareholderDashboardPage';
import ShareholderImportPage    from '../fund-accounting/shareholders/ShareholderImportPage';

export default function ShareholderIndexPage() {
  const navigate = useNavigate();
  const { '*': wildcard = '' } = useParams<{ '*': string }>();
  const tabKey = wildcard.split('/')[0] || 'dashboard';

  return (
    <Tabs
      activeKey={tabKey}
      onChange={key => navigate(`/shareholders/${key}`)}
      type="card"
      items={[
        {
          key: 'dashboard',
          label: 'Dashboard Cổ đông',
          children: <ShareholderDashboardPage onImportClick={() => navigate('/shareholders/import')} />,
        },
        {
          key: 'import',
          label: 'Import danh sách',
          children: <ShareholderImportPage />,
        },
      ]}
    />
  );
}
