'use client';

export default function FloatingSocialIcons() {
  const socialLinks = [
    { icon: '💬', name: 'WhatsApp', href: '#' },
    { icon: '📘', name: 'Facebook', href: '#' },
    { icon: '💼', name: 'LinkedIn', href: '#' },
    { icon: '📷', name: 'Instagram', href: '#' }
  ];

  return (
    <div className="floating-social-icons">
      {socialLinks.map((social, index) => (
        <a
          key={index}
          href={social.href}
          className="floating-social-icon"
          aria-label={social.name}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>{social.icon}</span>
        </a>
      ))}
    </div>
  );
}
