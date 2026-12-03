import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FilingsOne',
    short_name: 'FilingsOne',
    description: 'Business registration, tax and compliance services',
    start_url: '/',
    display: 'browser',
    background_color: '#FFFFFF',
    theme_color: '#071F41',
    icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png' }],
  };
}
