'use client';

export default function ServiceHighlights() {
  const services = [
    {
      icon: '🛡️',
      title: 'Govt. Compliant',
      description: 'Verified & Safe Platform'
    },
    {
      icon: '📱',
      title: 'Instant Alerts',
      description: 'Real-time Notifications'
    },
    {
      icon: '🤝',
      title: 'Community Support',
      description: 'Join Our Network'
    },
    {
      icon: '🔍',
      title: 'AI Matching',
      description: 'Smart Recognition'
    },
    {
      icon: '⚡',
      title: 'Quick Response',
      description: 'Fast Action Time'
    }
  ];

  return (
    <div className="service-highlights">
      <div className="service-highlights-container">
        {services.map((service, index) => (
          <div key={index} className="service-highlight-item">
            <div className="service-icon">{service.icon}</div>
            <div className="service-text">
              <h4 className="service-title">{service.title}</h4>
              <p className="service-description">{service.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
