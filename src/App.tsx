import { RouterProvider } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { router } from './router';

export default function App() {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#193665',
          colorLink: '#193665',
          colorLinkHover: '#142d54',
          borderRadius: 6,
        },
        components: {
          Button: { colorPrimary: '#193665' },
          Menu:   { colorItemBgSelected: '#193665', colorItemTextSelected: '#ffffff' },
          Tabs:   { colorPrimary: '#193665' },
        },
      }}
    >
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}
