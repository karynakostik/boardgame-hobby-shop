import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider, theme } from 'antd';
import { ShopProvider } from '@/context/ShopContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Світ ігор і хобі — Інтернет-магазин',
  description: 'Каталог настільних ігор та товарів для хобі',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body>
        <Suspense fallback={null}>
          <AntdRegistry>
            <ConfigProvider
              theme={{
                algorithm: theme.defaultAlgorithm,
                token: {
                  colorPrimary: '#f97316',
                  colorLink: '#ea580c',
                  borderRadius: 8,
                },
              }}
            >
              <ShopProvider>{children}</ShopProvider>
            </ConfigProvider>
          </AntdRegistry>
        </Suspense>
      </body>
    </html>
  );
}