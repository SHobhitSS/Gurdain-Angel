'use client';

import { useState, useEffect } from 'react';
import { statsApi } from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function StatsSection() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await statsApi.getStats();
      if (response.success) {
        setStats(response.stats);
      } else {
        setError('Failed to load statistics');
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError(err.message || 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  // Default stats for loading/error states
  const defaultStats = {
    totalReported: 0,
    totalFound: 0,
    activeCases: 0,
    successRate: 0,
    communityMembers: 0,
    responseTime: 'N/A',
  };

  const displayStats = stats || defaultStats;

  return (
    <div className="stats-section-modern">
      <div className="stats-container-modern">
        <div className="stats-content-modern">
          <h2 className="section-title-modern">Platform Statistics</h2>
          <p className="section-subtitle-modern">
            Our impact in keeping children safe
          </p>
          
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <LoadingSpinner text="Loading statistics..." />
            </div>
          ) : error ? (
            <div style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'var(--error-color)', marginBottom: '20px' }}>
                {error}
              </p>
              <button 
                onClick={fetchStats}
                className="btn btn-primary"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="stats-grid-modern">
              <div className="stat-card-modern">
                <div className="stat-icon-modern">📊</div>
                <div className="stat-value-modern">{displayStats.totalReported.toLocaleString()}</div>
                <div className="stat-label-modern">Children Reported</div>
              </div>
              
              <div className="stat-card-modern">
                <div className="stat-icon-modern">✅</div>
                <div className="stat-value-modern">{displayStats.totalFound.toLocaleString()}</div>
                <div className="stat-label-modern">Children Found</div>
              </div>
              
              <div className="stat-card-modern">
                <div className="stat-icon-modern">🔍</div>
                <div className="stat-value-modern">{displayStats.activeCases}</div>
                <div className="stat-label-modern">Active Cases</div>
              </div>
              
              <div className="stat-card-modern">
                <div className="stat-icon-modern">📈</div>
                <div className="stat-value-modern">{displayStats.successRate}%</div>
                <div className="stat-label-modern">Success Rate</div>
              </div>
              
              <div className="stat-card-modern">
                <div className="stat-icon-modern">👥</div>
                <div className="stat-value-modern">{displayStats.communityMembers.toLocaleString()}</div>
                <div className="stat-label-modern">Community Members</div>
              </div>
              
              <div className="stat-card-modern">
                <div className="stat-icon-modern">⏱️</div>
                <div className="stat-value-modern">{displayStats.responseTime}</div>
                <div className="stat-label-modern">Avg Response Time</div>
              </div>
            </div>
          )}
        </div>
        
        <div className="stats-image-modern">
          <div className="image-placeholder-modern">
            <div className="placeholder-content-modern">
              <span className="placeholder-icon-modern">🛡️</span>
              <p className="placeholder-text-modern">Protecting Children</p>
              <p className="placeholder-subtext">Together We Make a Difference</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
