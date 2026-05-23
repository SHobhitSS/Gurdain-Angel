'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import LoadingSpinner from '@/components/LoadingSpinner';
import Alert from '@/components/Alert';
import { useAuth } from '@/hooks/useAuth';

export default function MatchDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [foundChild, setFoundChild] = useState(null);
  const [missingChild, setMissingChild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (params.foundId && params.missingId) {
      fetchMatchDetails();
    }
  }, [params, user, authLoading]);

  const fetchMatchDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const [foundResponse, missingResponse] = await Promise.all([
        fetch(`/api/found/${params.foundId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`/api/missing/${params.missingId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!foundResponse.ok || !missingResponse.ok) {
        throw new Error('Failed to fetch match details');
      }

      const foundData = await foundResponse.json();
      const missingData = await missingResponse.json();

      setFoundChild(foundData.foundChild);
      setMissingChild(missingData.missingChild);
    } catch (err) {
      setError(err.message || 'Failed to load match details');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <LoadingSpinner text="Loading match details..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <Alert type="error" message={error} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="card" style={{ maxWidth: '900px', margin: '30px auto' }}>
          <h1 style={{ marginBottom: '30px', color: 'var(--secondary-color)', textAlign: 'center' }}>
            🎯 Match Found!
          </h1>

          {foundChild && missingChild && (
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
              <div className="card" style={{ background: '#f0f9ff' }}>
                <h3 style={{ marginBottom: '15px', color: '#3b82f6' }}>Found Child</h3>
                {foundChild.image && (
                  <img 
                    src={foundChild.image} 
                    alt="Found child" 
                    style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px' }}
                  />
                )}
                <p><strong>Location:</strong> {foundChild.location?.address || `${foundChild.location?.latitude}, ${foundChild.location?.longitude}`}</p>
                <p><strong>Reported:</strong> {new Date(foundChild.reportedAt).toLocaleString()}</p>
                {foundChild.additionalInfo && (
                  <p><strong>Additional Info:</strong> {foundChild.additionalInfo}</p>
                )}
              </div>

              <div className="card" style={{ background: '#fef3c7' }}>
                <h3 style={{ marginBottom: '15px', color: '#f59e0b' }}>Missing Child Report</h3>
                {missingChild.image && (
                  <img 
                    src={missingChild.image} 
                    alt="Missing child" 
                    style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px' }}
                  />
                )}
                <p><strong>Name:</strong> {missingChild.childName}</p>
                <p><strong>Age:</strong> {missingChild.age} years</p>
                <p><strong>Gender:</strong> {missingChild.gender}</p>
                <p><strong>Description:</strong> {missingChild.description}</p>
                <p><strong>Last Seen:</strong> {missingChild.lastSeenLocation?.address || `${missingChild.lastSeenLocation?.latitude}, ${missingChild.lastSeenLocation?.longitude}`}</p>
                <p><strong>Reported:</strong> {new Date(missingChild.reportedAt).toLocaleString()}</p>
              </div>
            </div>
          )}

          <div className="card" style={{ background: '#f0fdf4', border: '2px solid #10b981' }}>
            <h3 style={{ marginBottom: '15px', color: '#10b981' }}>Next Steps</h3>
            <ol style={{ lineHeight: '2', paddingLeft: '20px' }}>
              <li>Compare the photos carefully</li>
              <li>Contact the parent through the provided contact information</li>
              <li>Verify the child's identity before reuniting</li>
              <li>Update the case status once confirmed</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}




