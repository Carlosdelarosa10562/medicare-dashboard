'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SideNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <>
      {/* Hamburger Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e1e1e] text-gray-400 active:bg-[#2a2a2a]"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Backdrop */}
      {isOpen && (
        <button
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-black/50"
        />
      )}

      {/* Side Menu */}
      <nav className={`fixed left-0 top-0 z-40 h-screen w-64 bg-[#0a0a0a] border-r border-[#2a2a2a] transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Header */}
        <div className="border-b border-[#2a2a2a] px-6 py-6">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Navigation</p>
        </div>

        {/* Menu Items */}
        <div className="space-y-2 p-4">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className={`block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
              isActive('/')
                ? 'bg-blue-600/20 text-blue-400'
                : 'text-gray-300 active:bg-[#1e1e1e]'
            }`}
          >
            Daily Tracker
          </Link>

          <Link
            href="/trends"
            onClick={() => setIsOpen(false)}
            className={`block rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
              isActive('/trends')
                ? 'bg-blue-600/20 text-blue-400'
                : 'text-gray-300 active:bg-[#1e1e1e]'
            }`}
          >
            Trends
          </Link>
        </div>
      </nav>
    </>
  );
}
