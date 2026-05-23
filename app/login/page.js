'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Alert from '@/components/Alert';
import LoadingSpinner from '@/components/LoadingSpinner';
import { authApi } from '@/lib/api';

export default function Login() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // First check if server is healthy
      try {
        const healthCheck = await fetch('/api/health');
        const health = await healthCheck.json();
        console.log('Server health:', health);
        
        if (health.database !== 'connected') {
          setError(`Database connection issue: ${health.database}. Please check your MongoDB connection in .env.local`);
          setLoading(false);
          return;
        }
      } catch (healthError) {
        console.error('Health check failed:', healthError);
        // Continue anyway - might be CORS or other issue
      }

      const data = await authApi.login(formData);

      // Store token
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Check if there's a redirect path stored (from home page report actions)
      const redirectPath = localStorage.getItem('redirectAfterLogin');
      if (redirectPath) {
        localStorage.removeItem('redirectAfterLogin');
        router.push(redirectPath);
      } else {
        // Default redirect to dashboard
        router.push('/dashboard');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="card" style={{ maxWidth: '500px', margin: '50px auto' }}>
          <h1 style={{ marginBottom: '30px', textAlign: 'center', color: 'var(--secondary-color)' }}>
            Login
          </h1>

          {error && <Alert type="error" message={error} onClose={() => setError('')} />}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? <LoadingSpinner size="small" text="" /> : 'Login'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '20px' }}>
            Don't have an account? <Link href="/register">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
