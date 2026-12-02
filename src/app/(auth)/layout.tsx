'use client';

import NotificationGate from "@/components/providers/NotificationGate";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-primary via-brand-secondary to-brand-primary relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)]" />
      <div className="relative z-10 w-full max-w-md">
        <NotificationGate>   {children}</NotificationGate>
      </div>
    </div>
  );
}