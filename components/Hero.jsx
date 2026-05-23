'use client';

import { useState, useEffect } from 'react';
import { statsApi } from '@/lib/api';

export default function Hero({ userName, userRole }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await statsApi.getStats();
      if (response.success) {
        setStats(response.stats);
      }
    } catch (err) {
      console.error('Error fetching stats for hero:', err);
      // Use default values on error
      setStats({
        totalFound: 0,
        successRate: 0,
        communityMembers: 0,
      });
    }
  };

  // Default stats for loading state
  const displayStats = stats || {
    totalFound: 0,
    successRate: 0,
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
            <a href="/parent" className="hero-action-btn primary">
              <span>Report Missing</span>
            </a>
            <a href="/angel" className="hero-action-btn secondary">
              <span>Report Found</span>
            </a>
          </div>

          <div className="hero-user-info">
            <p>Welcome, <strong>{userName || 'User'}</strong> • Role: <strong>{userRole || 'Member'}</strong></p>
          </div>
        </div>
      </div>
      
      <div className="hero-right">
        <div className="hero-promo-banner">
          <div className="promo-content">
            <div className="promo-header">
              <h3 className="promo-title">Community Impact</h3>
            </div>
            <div className="promo-stats">
              <div className="promo-stat-item">
                <div className="promo-stat-value">{displayStats.totalFound.toLocaleString()}</div>
                <div className="promo-stat-label">Children Found</div>
              </div>
              <div className="promo-stat-item">
                <div className="promo-stat-value">{displayStats.successRate}%</div>
                <div className="promo-stat-label">Success Rate</div>
              </div>
            </div>
            <div className="promo-highlight">
              <p className="promo-text">Join <strong>{displayStats.communityMembers.toLocaleString()}+</strong> community members protecting children</p>
            </div>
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
