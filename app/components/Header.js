'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/videos', label: 'Videos' },
  { href: '/services', label: 'Services' },
  { href: '/quote', label: 'Pricing' },
  { href: '/service-areas', label: 'Service Areas' },
  { href: '/homebuyer-red-flags', label: 'Red Flags' },
  { href: '/realtors', label: 'Realtors' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname() || '/';

  const isActive = (href) => pathname === href || pathname.startsWith(href + '/');

  return (
    <header className="header glass-header">
      <div className="container nav-container">
        <Link prefetch={false} href="/" className="logo">
          <Image src="/images/Logopng.webp" alt="Foresight Home Inspections - Certified Master Inspector in Atlanta GA" width={68} height={58} sizes="68px" style={{ height: '58px', width: '68px', objectFit: 'contain' }} loading="eager" />
          <span className="sr-only">Foresight Home Inspections</span>
        </Link>
        <button
          className={`mobile-menu-btn ${menuOpen ? 'active' : ''}`}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span><span></span><span></span>
        </button>
        <nav aria-label="Main navigation">
          <ul className={`nav-links ${menuOpen ? 'nav-open' : ''}`}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  prefetch={false}
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="tel:678-480-2110"
                className="header-phone-link"
                aria-label="Call Foresight Home Inspections at (678) 480-2110"
                onClick={() => setMenuOpen(false)}
              >
                (678) 480-2110
              </a>
            </li>
            <li>
              <Link prefetch={false} href="/quote" className="btn btn-gold" onClick={() => setMenuOpen(false)}>Get Instant Quote</Link>
            </li>
            <li className="mobile-only-nav-item">
              <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
                Schedule Online 24/7
              </a>
            </li>
          </ul>
        </nav>
        {menuOpen && (
          <div
            className="nav-overlay"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
        )}
      </div>
    </header>
  );
}