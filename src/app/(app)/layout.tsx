'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Users, Bell, User, Home } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { href: '/agenda', icon: Calendar, label: 'Agenda' },
  { href: '/networking', icon: Users, label: 'Networking' },
  { href: '/notifications', icon: Bell, label: 'Alertas' },
  { href: '/profile', icon: User, label: 'Perfil' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-bma-light pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 safe-top bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="px-4 py-3 flex items-center justify-between">
          <Link href="/agenda" className="flex items-center gap-2">
            <span className="text-2xl">⚖️</span>
            <span className="font-display font-bold text-bma-primary">BMA 2026</span>
          </Link>

          {/* Status en vivo si aplica */}
          <div className="flex items-center gap-2">
            <span className="badge-live">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-1"></span>
              En vivo
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-4">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 safe-bottom bg-white border-t border-gray-200">
        <div className="flex items-center justify-around py-2">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center py-2 px-4"
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-0.5 w-8 h-1 bg-bma-secondary rounded-full"
                  />
                )}
                <Icon
                  className={`w-6 h-6 ${
                    isActive ? 'text-bma-primary' : 'text-gray-400'
                  }`}
                />
                <span
                  className={`text-xs mt-1 ${
                    isActive ? 'text-bma-primary font-medium' : 'text-gray-400'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
