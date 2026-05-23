'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TopInfoBar from '@/components/TopInfoBar';
import LoadingSpinner from '@/components/LoadingSpinner';
import Alert from '@/components/Alert';
import Hero from '@/components/Hero';
import ServiceHighlights from '@/components/ServiceHighlights';
import ChildrenList from '@/components/ChildrenList';
import StatsSection from '@/components/StatsSection';
import FAQAccordion from '@/components/FAQAccordion';
import Footer from '@/components/Footer';
import FloatingSocialIcons from '@/components/FloatingSocialIcons';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from '@/hooks/useLocation';
import { locationApi } from '@/lib/api';

export default function Dashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { location, loading: locationLoading, fetchLocation } = useLocation(true);
  const [locationUpdated, setLocationUpdated] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (location && !locationUpdated) {
      updateLocationOnServer();
    }
  }, [location]);

  const updateLocationOnServer = async () => {
    try {
      await locationApi.update(location);
      setLocationUpdated(true);
    } catch (error) {
      console.error('Failed to update location:', error);
    }
  };

  if (authLoading) {
    return (
      <div>
        <TopInfoBar />
        <Navbar />
        <div className="container">
          <LoadingSpinner text="Loading dashboard..." />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="dashboard-page-modern">
      <TopInfoBar />
      <Navbar />
      
      <div className="container-modern">
        {/* Location Alerts */}
        {locationLoading && (
          <Alert type="info" message="📍 Getting your location..." />
        )}

        {location && !locationLoading && (
          <Alert
            type="success"
            message={`📍 Location updated: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}
          />
        )}

        {/* Hero Section */}
        <Hero userName={user.name} userRole={user.role} />

        {/* Service Highlights */}
        <ServiceHighlights />

        {/* Children List Section */}
        <ChildrenList />

        {/* Stats Section */}
        <StatsSection />

        {/* FAQ Section */}
        <FAQAccordion />
      </div>
      
      {/* Floating Social Icons */}
      <FloatingSocialIcons />
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
