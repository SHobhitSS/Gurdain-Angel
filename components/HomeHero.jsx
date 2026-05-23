'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { statsApi } from '@/lib/api';

export default function HomeHero() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await statsApi.getStats();
      if (response.success) {
        setStats(response.stats);
      }
    } catch (err) {
      console.error('Error fetching stats for home hero:', err);
      // Use default values on error
      setStats({
        totalFound: 0,
        communityMembers: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReportAction = (path) => {
    if (!isAuthenticated) {
      // Store the intended destination to redirect after login
      localStorage.setItem('redirectAfterLogin', path);
      router.push('/login');
    } else {
      router.push(path);
    }
  };

  // Default stats for loading state
  const displayStats = stats || {
    totalFound: 0,
    communityMembers: 0,
  };

  return (
    <div className="hero-section-modern">
      <div className="hero-left">
        <div className="hero-text-content">
          <h1 className="hero-main-title">Child Safety</h1>
          <h2 className="hero-subtitle-large">Protection For Every Child</h2>
          <p className="hero-description">
            Presenting the safe, reliable and community-driven solution to protect our children
          </p>
          
          <div className="hero-quick-actions">
            <button 
              onClick={() => handleReportAction('/parent')}
              className="hero-action-btn primary"
            >
              <span>Report Missing</span>
            </button>
            <button 
              onClick={() => handleReportAction('/angel')}
              className="hero-action-btn secondary"
            >
              <span>Report Found</span>
            </button>
          </div>

          {!isAuthenticated && (
            <div className="hero-auth-actions">
              <p className="hero-auth-text">New to the platform? Join us today!</p>
              <div className="hero-auth-buttons">
                <button 
                  onClick={() => router.push('/register')}
                  className="hero-action-btn secondary"
                >
                  Register Now
                </button>
                <button 
                  onClick={() => router.push('/login')}
                  className="hero-action-btn primary"
                >
                  Login
                </button>
              </div>
            </div>
          )}

          {isAuthenticated && (
            <div className="hero-user-info">
              <button 
                onClick={() => router.push('/dashboard')}
                className="hero-action-btn secondary"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="hero-right">
        <div className="hero-promo-banner">
          <div className="promo-content">
            <div className="promo-header">
              <h3 className="promo-title">Join Our Community</h3>
            </div>
            {loading ? (
              <div className="promo-stats">
                <div className="promo-stat-item">
                  <div className="promo-stat-value">...</div>
                  <div className="promo-stat-label">Loading...</div>
                </div>
              </div>
            ) : (
              <>
                <div className="promo-stats">
                  <div className="promo-stat-item">
                    <div className="promo-stat-value">{displayStats.communityMembers.toLocaleString()}{displayStats.communityMembers > 0 ? '+' : ''}</div>
                    <div className="promo-stat-label">Community Members</div>
                  </div>
                  <div className="promo-stat-item">
                    <div className="promo-stat-value">{displayStats.totalFound.toLocaleString()}</div>
                    <div className="promo-stat-label">Children Found</div>
                  </div>
                </div>
                <div className="promo-highlight">
                  <p className="promo-text">Together we can make a <strong>real difference</strong> in protecting our children</p>
                </div>
              </>
            )}
            <div className="promo-image-placeholder">
              <div className="promo-illustration">
                <span className="illustration-icon">🛡️</span>
                <p>Together We Protect</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
