import { Suspense, type ReactNode } from 'react';
import { StudyShell } from '@/components/layout/StudyShell';
import { LoadingScreen } from '@/components/ui/LoadingScreen';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<LoadingScreen />}><StudyShell>{children}</StudyShell></Suspense>;
}
