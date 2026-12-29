'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

const BackgroundAudioPlayer = dynamic(
  () => import('./BackgroundAudioPlayer'),
  { ssr: false }
);

function isExcludedRoute(pathname) {
  return Boolean(
    pathname &&
      (pathname.startsWith('/dashboard') ||
        pathname.startsWith('/admin') ||
        pathname.startsWith('/concierge'))
  );
}

export default function WidgetWrapper() {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || isExcludedRoute(pathname)) {
    return null;
  }

  return <BackgroundAudioPlayer />;
}
