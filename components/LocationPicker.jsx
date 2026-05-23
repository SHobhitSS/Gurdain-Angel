'use client';

import { useState, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';

export default function LocationPicker({ onLocationChange, initialLocation = null }) {
  const [location, setLocation] = useState(initialLocation);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    if (!manualMode && !location) {
      getCurrentLocation();
    }
  }, [manualMode]);

  const getCurrentLocation = () => {
    setLoading(true);
    setError('');

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setManualMode(true);
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setLocation(newLocation);
        onLocationChange(newLocation);
        setLoading(false);
      },
      (err) => {
        setError('Could not get your location. Please enter manually.');
        setManualMode(true);
        setLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const handleManualInput = (field, value) => {
    const newLocation = {
      ...location,
      [field]: parseFloat(value) || 0,
    };
    setLocation(newLocation);
    onLocationChange(newLocation);
  };

  return (
    <div className="location-picker">
      <label className="form-label">Location *</label>
      
      {!manualMode && (
        <div className="location-auto">
          {loading ? (
            <div className="location-loading">
              <LoadingSpinner size="small" text="Getting your location..." />
            </div>
          ) : location ? (
            <div className="location-display">
              <span className="location-icon">📍</span>
              <span>
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </span>
              <button
                type="button"
                onClick={() => setManualMode(true)}
                className="btn-link"
              >
                Enter manually
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={getCurrentLocation}
              className="btn btn-secondary"
            >
              Get My Location
            </button>
          )}
        </div>
      )}

      {manualMode && (
        <div className="location-manual">
          <div className="form-row">
            <div className="form-group">
              <label>Latitude</label>
              <input
                type="number"
                step="any"
                value={location?.latitude || ''}
                onChange={(e) => handleManualInput('latitude', e.target.value)}
                placeholder="e.g., 28.6139"
                required
              />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input
                type="number"
                step="any"
                value={location?.longitude || ''}
                onChange={(e) => handleManualInput('longitude', e.target.value)}
                placeholder="e.g., 77.2090"
                required
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setManualMode(false);
              getCurrentLocation();
            }}
            className="btn-link"
          >
            Use automatic location
          </button>
        </div>
      )}

      {error && <div className="alert alert-warning">{error}</div>}
    </div>
  );
}

