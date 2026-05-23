'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link href="/" className="navbar-logo">
          <h1>🛡️ Child Safety Platform</h1>
        </Link>
        
        <button 
          className="mobile-menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-nav ${isMenuOpen ? 'active' : ''}`}>
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>
                Dashboard
              </Link>
              <Link href="/parent" onClick={() => setIsMenuOpen(false)}>
                Report Missing
              </Link>
              <Link href="/angel" onClick={() => setIsMenuOpen(false)}>
                Report Found
              </Link>
              <span className="navbar-user">👤 {user.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/register" onClick={() => setIsMenuOpen(false)}>
                Register
              </Link>
              <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

