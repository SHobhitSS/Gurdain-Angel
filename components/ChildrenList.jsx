'use client';

import { useState, useEffect } from 'react';
import { childrenApi } from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function ChildrenList() {
  const [activeTab, setActiveTab] = useState('All');
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchChildren();
  }, [activeTab]);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Map tab names to API status values
      const statusMap = {
        'All': 'all',
        'Missing': 'missing',
        'Found': 'found',
      };
      
      const status = statusMap[activeTab] || 'all';
      const response = await childrenApi.getAll(status);
      
      if (response.success) {
        setChildren(response.children || []);
      } else {
        setError('Failed to load children data');
      }
    } catch (err) {
      console.error('Error fetching children:', err);
      setError(err.message || 'Failed to load children data');
    } finally {
      setLoading(false);
    }
  };

  const tabs = ['All', 'Missing', 'Found'];

  return (
    <div className="children-list-section-modern">
      <div className="children-list-header">
        <h2 className="section-title-modern">Reported Children</h2>
        <div className="children-list-tabs">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      
      {loading ? (
        <div style={{ padding: '60px', textAlign: 'center' }}>
          <LoadingSpinner text="Loading children data..." />
        </div>
      ) : error ? (
        <div style={{ padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--error-color)', marginBottom: '20px' }}>
            {error}
          </p>
          <button 
            onClick={fetchChildren}
            className="btn btn-primary"
          >
            Retry
          </button>
        </div>
      ) : children.length === 0 ? (
        <div style={{ padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
            No children found. {activeTab === 'All' ? 'Be the first to report a missing or found child.' : `No ${activeTab.toLowerCase()} children at the moment.`}
          </p>
        </div>
      ) : (
        <div className="children-grid-modern">
          {children.map((child) => (
            <div key={child.id} className="child-card-modern">
              <div className="child-image-modern">
                {child.image ? (
                  <img 
                    src={child.image} 
                    alt={child.name}
                    className="child-image-actual"
                    onError={(e) => {
                      // Fallback to placeholder if image fails to load
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className="child-image-placeholder-fallback"
                  style={{ display: child.image ? 'none' : 'flex' }}
                >
                  <span className="child-icon-modern">👶</span>
                </div>
                <div className={`child-badge child-badge-${child.status.toLowerCase()}`}>
                  {child.status}
                </div>
              </div>
              <div className="child-info-modern">
                <h3 className="child-name-modern">{child.name}</h3>
                <div className="child-meta">
                  <span className="child-meta-item">👤 {child.age} {typeof child.age === 'number' ? 'years' : ''}</span>
                  <span className="child-meta-item">📍 {child.location || 'Location not available'}</span>
                </div>
                <p className="child-description-modern">{child.description || 'No description available'}</p>
                <div className="child-footer">
                  <span className="child-date">
                    {child.type === 'missing' ? 'Reported: ' : 'Found: '}
                    {child.lastSeen}
                  </span>
                  {child.matchConfidence && (
                    <span className="child-match-confidence">
                      Match: {child.matchConfidence.toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
