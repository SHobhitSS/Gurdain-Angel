'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ImageUpload from '@/components/ImageUpload';
import LocationPicker from '@/components/LocationPicker';
import Alert from '@/components/Alert';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useAuth } from '@/hooks/useAuth';
import { missingChildApi } from '@/lib/api';

export default function ParentPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    childName: '',
    age: '',
    gender: 'male',
    description: '',
    alertRadius: '10',
  });
  const [location, setLocation] = useState(null);
  const [image, setImage] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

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
    setLoading(true);

    if (!image) {
      setError('Please upload a photo of the child');
      setLoading(false);
      return;
    }

    if (!location) {
      setError('Please allow location access or enter location manually');
      setLoading(false);
      return;
    }

    try {
      const address = await getAddressFromCoordinates(
        location.latitude,
        location.longitude
      );

      const formDataToSend = new FormData();
      formDataToSend.append('childName', formData.childName);
      formDataToSend.append('age', formData.age);
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('latitude', location.latitude);
      formDataToSend.append('longitude', location.longitude);
      formDataToSend.append('address', address);
      formDataToSend.append('alertRadius', formData.alertRadius);
      formDataToSend.append('image', image);

      const data = await missingChildApi.register(formDataToSend);

      setSuccess(
        `Successfully registered ${formData.childName} as missing. Alerts have been sent to nearby community members.`
      );
      
      // Reset form
      setFormData({
        childName: '',
        age: '',
        gender: 'male',
        description: '',
        alertRadius: '10',
      });
      setImage(null);
      setLocation(null);
    } catch (err) {
      setError(err.message || 'Failed to register missing child');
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
            Report Missing Child
          </h1>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}
          {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Child's Name *</label>
              <input
                type="text"
                required
                value={formData.childName}
                onChange={(e) => setFormData({ ...formData, childName: e.target.value })}
                placeholder="Enter child's full name"
              />
            </div>

            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                required
                min="0"
                max="18"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="Enter child's age"
              />
            </div>

            <div className="form-group">
              <label>Gender *</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Description *</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what the child was wearing, any distinctive features, etc."
                rows={4}
              />
            </div>

            <ImageUpload
              onImageChange={setImage}
              required
              label="Child's Photo *"
            />

            <LocationPicker
              onLocationChange={setLocation}
              initialLocation={location}
            />

            <div className="form-group">
              <label>Alert Radius (km)</label>
              <input
                type="number"
                min="1"
                max="50"
                value={formData.alertRadius}
                onChange={(e) => setFormData({ ...formData, alertRadius: e.target.value })}
              />
              <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
                Notifications will be sent to users within this radius
              </small>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '20px' }}
              disabled={loading}
            >
              {loading ? <LoadingSpinner size="small" text="" /> : 'Register Missing Child'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
