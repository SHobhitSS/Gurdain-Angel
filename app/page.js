'use client';

import Navbar from '@/components/Navbar';
import TopInfoBar from '@/components/TopInfoBar';
import HomeHero from '@/components/HomeHero';
import ServiceHighlights from '@/components/ServiceHighlights';
import ChildrenList from '@/components/ChildrenList';
import StatsSection from '@/components/StatsSection';
import FAQAccordion from '@/components/FAQAccordion';
import Footer from '@/components/Footer';
import FloatingSocialIcons from '@/components/FloatingSocialIcons';

export default function Home() {
  return (
    <div className="dashboard-page-modern">
      <TopInfoBar />
      <Navbar />
      
      <div className="container-modern">
        {/* Hero Section */}
        <HomeHero />
          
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
