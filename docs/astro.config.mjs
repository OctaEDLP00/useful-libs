// @ts-check
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'

// https://astro.build/config
export default defineConfig({
  site: 'https://octaedlp00.github.io',
  base: '/useful-libs',
  integrations: [
    starlight({
      title: 'Useful Libs',
      description: 'Focused, lightweight JavaScript / TypeScript utility packages.',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/OctaEDLP00/useful-libs' },
      ],
      sidebar: [
        {
          label: 'Guide',
          items: [{ label: 'Getting Started', slug: 'guides/getting-started' }],
        },
        {
          label: 'Packages',
          items: [{ autogenerate: { directory: 'packages' } }],
        },
      ],
    }),
  ],
})
