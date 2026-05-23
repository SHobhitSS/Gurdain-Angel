'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ImageUpload from '@/components/ImageUpload';
import LocationPicker from '@/components/LocationPicker';
import Alert from '@/components/Alert';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { foundChildApi } from '@/lib/api';

export default function AngelPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [location, setLocation] = useState(null);
  const [image, setImage] = useState(null);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [matching, setMatching] = useState(false);
  const [matches, setMatches] = useState([]);
  const [matchDetails, setMatchDetails] = useState([]);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false); // to show "no match" state after first search

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const getAddressFromCoordinates = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      return data.display_name || '';
    } catch (error) {
      return '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setMatches([]);
    setMatchDetails([]);
    setHasSubmitted(false);
    setLoading(true);

    if (!image) {
      setError('Please upload a photo of the found child');
      setLoading(false);
      return;
    }

    if (!location) {
      setError('Please allow location access');
      setLoading(false);
      return;
    }

    try {
      const address = await getAddressFromCoordinates(
        location.latitude,
        location.longitude
      );

      const formDataToSend = new FormData();
      formDataToSend.append('latitude', location.latitude);
      formDataToSend.append('longitude', location.longitude);
      formDataToSend.append('address', address);
      formDataToSend.append('additionalInfo', additionalInfo);
      formDataToSend.append('image', image);

      // Store uploaded image URL for display
      if (image) {
        setUploadedImageUrl(URL.createObjectURL(image));
      }

      setMatching(true);
      const data = await foundChildApi.register(formDataToSend);
      setMatching(false);

      if (data.foundChild.matches && data.foundChild.matches.length > 0) {
        setMatches(data.foundChild.matches);
        // Store found child image URL from API response
        if (data.foundChild.image) {
          setUploadedImageUrl(data.foundChild.image);
        }
        // Fetch match details with images and parent info
        const details = await Promise.all(
          data.foundChild.matches.map(async (match, index) => {
            try {
              const response = await fetch(`/api/missing/${match.missingChildId}`, {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
              });
              if (response.ok) {
                const missingData = await response.json();
                // Add notification info if available
                const notificationInfo = data.notifications && data.notifications[index] 
                  ? data.notifications[index] 
                  : null;
                return { 
                  ...match, 
                  missingChild: missingData.missingChild,
                  notificationInfo,
                  foundChildImage: data.foundChild.image,
                };
              }
            } catch (err) {
              console.error('Error fetching match details:', err);
            }
            return match;
          })
        );
        setMatchDetails(details);
        setSuccess(
          `🎉 Match found right now! ${data.foundChild.matches.length} potential match(es) detected. Parents have been notified automatically via push notifications.`
        );
      } else {
        setSuccess(
          'Found child registered, but no visual match was found in the missing children database right now.'
        );
      }

      setHasSubmitted(true);

      // Reset form
      setImage(null);
      setAdditionalInfo('');
    } catch (err) {
      setError(err.message || 'Failed to register found child');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <LoadingSpinner text="Loading..." />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="card" style={{ maxWidth: '800px', margin: '30px auto' }}>
          <h1 style={{ marginBottom: '30px', color: 'var(--secondary-color)' }}>
            👼 Report Found Child
          </h1>

          <div style={{ marginBottom: '30px', padding: '20px', background: 'var(--bg-light)', borderRadius: '8px', border: '1px solid var(--primary-color)' }}>
            <h3 style={{ marginBottom: '10px', color: 'var(--secondary-color)' }}>How It Works:</h3>
            <ol style={{ color: '#666', lineHeight: '1.8', paddingLeft: '20px' }}>
              <li>Upload a clear photo of the found child (face must be visible)</li>
              <li>Allow location access or enter location manually</li>
              <li>Our AI system will automatically match the photo with missing child reports</li>
              <li>If a match is found (70%+ similarity), parents will be notified immediately</li>
              <li>You'll see match results with child details</li>
            </ol>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}
          {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

          {matching && (
            <div className="card" style={{ marginTop: '20px', textAlign: 'center', padding: '40px' }}>
              <LoadingSpinner size="medium" text="Matching photo with database..." />
              <p style={{ marginTop: '20px', color: '#666' }}>
                Our AI is comparing the photo with all missing child reports...
              </p>
            </div>
          )}

          {/* Immediate match status banner */}
          {!matching && hasSubmitted && matches.length > 0 && (
            <div
              className="card"
              style={{
                marginTop: '20px',
                padding: '16px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #ecfdf3 0%, #dcfce7 100%)',
                border: '1px solid #16a34a',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span style={{ fontSize: '22px' }}>✅</span>
              <div>
                <div style={{ fontWeight: 600, color: '#166534' }}>
                  Live match found – parents have been notified.
                </div>
                <div style={{ fontSize: '13px', color: '#4b5563' }}>
                  You can see the side‑by‑side comparison and match confidence below.
                </div>
              </div>
            </div>
          )}

          {/* Explicit "no match" state after search */}
          {!matching && hasSubmitted && matches.length === 0 && (
            <div
              className="card"
              style={{
                marginTop: '20px',
                padding: '16px',
                borderRadius: '8px',
                background: '#fef2f2',
                border: '1px solid #fecaca',
              }}
            >
              <div style={{ fontWeight: 600, color: '#b91c1c', marginBottom: '4px' }}>
                No visual match found yet
              </div>
              <div style={{ fontSize: '13px', color: '#7f1d1d' }}>
                The report has still been saved and shared through alerts. If a new case matches this child in
                the future, parents will be notified.
              </div>
            </div>
          )}

          {matches.length > 0 && (
            <div className="card" style={{ marginTop: '20px', background: 'var(--bg-light)', border: '2px solid var(--primary-color)' }}>
              <h3 style={{ marginBottom: '20px', color: 'var(--secondary-color)', fontSize: '24px' }}>
                🎯 Potential Matches Found!
              </h3>
              {matchDetails.map((match, index) => (
                <div key={index} style={{ marginBottom: '20px', padding: '25px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                  <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    {/* Found Child Photo */}
                    {(uploadedImageUrl || match.foundChildImage) && (
                      <div style={{ flex: '0 0 150px' }}>
                        <h5 style={{ marginBottom: '10px', color: 'var(--secondary-color)', fontSize: '14px' }}>Found Child Photo:</h5>
                        <img 
                          src={match.foundChildImage || uploadedImageUrl} 
                          alt="Found child" 
                          style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--primary-color)' }}
                        />
                      </div>
                    )}
                    
                    {/* Missing Child Photo */}
                    {match.missingChild?.image && (
                      <div style={{ flex: '0 0 150px' }}>
                        <h5 style={{ marginBottom: '10px', color: 'var(--secondary-color)', fontSize: '14px' }}>Missing Child Photo:</h5>
                        <img 
                          src={match.missingChild.image} 
                          alt="Missing child" 
                          style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--primary-color)' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Match Details */}
                  <div style={{ marginBottom: '20px' }}>
                    <h4 style={{ marginBottom: '15px', color: '#1f2937', fontSize: '20px' }}>
                      🎯 Match Found: {match.childName}
                    </h4>
                    
                    {match.missingChild && (
                      <div style={{ background: '#f9fafb', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                        <p style={{ color: '#666', marginBottom: '8px' }}>
                          <strong>Age:</strong> {match.missingChild.age} years
                        </p>
                        <p style={{ color: '#666', marginBottom: '8px' }}>
                          <strong>Gender:</strong> {match.missingChild.gender}
                        </p>
                        <p style={{ color: '#666', marginBottom: '8px' }}>
                          <strong>Description:</strong> {match.missingChild.description}
                        </p>
                        {match.missingChild.lastSeenLocation?.address && (
                          <p style={{ color: '#666', marginBottom: '8px' }}>
                            <strong>Last Seen:</strong> {match.missingChild.lastSeenLocation.address}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Parent Contact Information */}
                    {match.notificationInfo && (
                      <div style={{ background: 'var(--bg-light)', padding: '15px', borderRadius: '8px', marginBottom: '15px', border: '1px solid var(--primary-color)' }}>
                        <h5 style={{ marginBottom: '10px', color: 'var(--secondary-color)' }}>Parent Contact Information:</h5>
                        <p style={{ color: '#666', marginBottom: '5px' }}>
                          <strong>Parent Name:</strong> {match.notificationInfo.parentName}
                        </p>
                        <p style={{ color: '#666', marginBottom: '5px' }}>
                          <strong>Email:</strong> {match.notificationInfo.parentEmail}
                        </p>
                        <p style={{ color: '#666', marginBottom: '5px' }}>
                          <strong>Phone:</strong> {match.notificationInfo.parentPhone}
                        </p>
                        <p style={{ color: '#059669', marginTop: '10px', fontWeight: '600' }}>
                          {match.notificationInfo.notificationSent ? '✓ Push notification sent successfully' : '⚠ Push notification not sent (parent may need to enable notifications)'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Match Confidence */}
                  <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', borderRadius: '8px', border: '2px solid #10b981', textAlign: 'center' }}>
                    <p style={{ marginBottom: '15px' }}>
                      <strong style={{ color: '#10b981', fontSize: '24px' }}>
                        Match Confidence: {match.similarity.toFixed(1)}%
                      </strong>
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: '#059669', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '24px' }}>✓</span>
                      <span style={{ fontWeight: '600', fontSize: '16px' }}>
                        Parent has been notified! They can contact you using the information above.
                      </span>
                    </div>
                    <p style={{ marginTop: '15px', color: '#666', fontSize: '14px' }}>
                      Please wait for the parent to contact you. Do not share this information publicly.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <ImageUpload
              onImageChange={setImage}
              required
              label="Child's Photo *"
            />
            <p style={{ color: '#666', fontSize: '14px', marginTop: '-15px', marginBottom: '20px' }}>
              Please ensure the child's face is clearly visible for best matching results.
            </p>

            <LocationPicker
              onLocationChange={setLocation}
              initialLocation={location}
            />

            <div className="form-group">
              <label>Additional Information</label>
              <textarea
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Any additional information about the child or situation..."
                rows={4}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '20px', fontSize: '18px', padding: '15px' }}
              disabled={loading || matching}
            >
              {loading || matching ? (
                <>
                  <LoadingSpinner size="small" text="" />
                  <span style={{ marginLeft: '10px' }}>
                    {loading ? 'Uploading...' : 'Matching with database...'}
                  </span>
                </>
              ) : (
                '🔍 Search for Matches'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
