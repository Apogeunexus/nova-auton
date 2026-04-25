import { Layout } from '@/components/shared/Layout';

export default function RedeApoioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Layout>
      {children}
    </Layout>
  );
}
