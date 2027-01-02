import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FitMenu | Restaurant Nutrition Facts & AI Meal Photo Analysis',
    short_name: 'FitMenu',
    description: 'Compare calories and macros across restaurant menus, and analyze meal photos with AI.',
    start_url: '/',
    display: 'standalone',
    background_color: '#090b0a',
    theme_color: '#b7ff2a',
    icons: [
      {
        src: '/fitmenu-logo.jpeg',
        sizes: '1024x1024',
        type: 'image/jpeg',
        purpose: 'any',
      },
      {
        src: '/fitmenu-logo.jpeg',
        sizes: '512x512',
        type: 'image/jpeg',
        purpose: 'any',
      },
      {
        src: '/fitmenu-logo.jpeg',
        sizes: '192x192',
        type: 'image/jpeg',
        purpose: 'maskable',
      },
    ],
  }
}
