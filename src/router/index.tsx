import { createBrowserRouter, redirect } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import DashboardPage         from '../pages/dashboard/DashboardPage';
import PortfolioIndexPage    from '../pages/portfolio/PortfolioIndexPage';
import OrderManagementPage   from '../pages/orders/OrderManagementPage';
import ComplianceDashboard   from '../pages/compliance/ComplianceDashboard';
import FundAccountingIndexPage from '../pages/fund-accounting/FundAccountingIndexPage';
import AuditTrailPage        from '../pages/settings/AuditTrailPage';
import FundConfigPage        from '../pages/settings/FundConfigPage';
import SimulationPage        from '../pages/simulation/SimulationPage';
import LegalIndexPage        from '../pages/legal/LegalIndexPage';
import ShareholderIndexPage  from '../pages/shareholders/ShareholderIndexPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        loader: () => redirect('/dashboard'),
      },
      { path: 'dashboard/*',        element: <DashboardPage />           },
      { path: 'portfolio/*',        element: <PortfolioIndexPage />       },
      { path: 'orders/*',           element: <OrderManagementPage />      },
      { path: 'compliance/*',       element: <ComplianceDashboard />      },
      { path: 'fund-accounting/*',  element: <FundAccountingIndexPage />  },
      { path: 'settings/audit-trail', element: <AuditTrailPage />        },
      { path: 'settings/fund-config', element: <FundConfigPage />        },
      { path: 'simulation/*',          element: <SimulationPage />          },
      { path: 'legal/*',               element: <LegalIndexPage />          },
      { path: 'shareholders/*',         element: <ShareholderIndexPage />    },
    ],
  },
]);
