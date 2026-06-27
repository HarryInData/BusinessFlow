'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useRouter } from 'next/navigation';
import { Menu, Bell, LogOut, User, Settings } from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  title: string;
  onMenuToggle: () => void;
}

export default function Header({ title, onMenuToggle }: HeaderProps) {
  const { currentUser, signOut } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      showToast('success', 'Signed out successfully');
      router.push('/login');
    } catch {
      showToast('error', 'Failed to sign out');
    }
  };

  const initials = currentUser?.displayName
    ? currentUser.displayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : currentUser?.email?.[0]?.toUpperCase() || 'U';

  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
          <Menu size={24} />
        </button>
        <h1 className="header-title">{title}</h1>
      </div>

      <div className="header-right">
        <button className="btn btn-ghost btn-icon" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <div className="dropdown" ref={dropdownRef}>
          <div
            className="header-user"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className="header-avatar">{initials}</div>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>
              {currentUser?.displayName || currentUser?.email || 'User'}
            </span>
          </div>

          {showDropdown && (
            <div className="dropdown-menu">
              <Link href="/settings" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                <User size={16} />
                <span>Profile</span>
              </Link>
              <Link href="/settings" className="dropdown-item" onClick={() => setShowDropdown(false)}>
                <Settings size={16} />
                <span>Settings</span>
              </Link>
              <div className="dropdown-divider" />
              <button className="dropdown-item" onClick={handleSignOut} style={{ color: 'var(--accent-danger)' }}>
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
