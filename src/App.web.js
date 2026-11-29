import React from 'react';
import { siteUrl } from './site';

export default function App() {
  return (
    <iframe
      title="BakeU"
      src={siteUrl}
      allow="geolocation"
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0 }}
    />
  );
}
