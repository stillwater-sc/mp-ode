import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://stillwater-sc.github.io',
  base: '/mp-ode',
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
  integrations: [
    starlight({
      title: 'Mixed-Precision ODE Solvers',
      description: 'Header-only C++20 ODE integrators under custom arithmetic, composing MTL5 and Universal',
      customCss: [
        'katex/dist/katex.min.css',
      ],
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/stillwater-sc/mp-ode' },
      ],
      editLink: {
        baseUrl: 'https://github.com/stillwater-sc/mp-ode/edit/main/docs-site/',
      },
      sidebar: [
        {
          label: 'Getting Started',
          autogenerate: { directory: 'getting-started' },
        },
        {
          label: 'Roadmap',
          autogenerate: { directory: 'roadmap' },
        },
        {
          label: 'Related',
          items: [
            { label: 'MTL5 documentation', link: 'https://stillwater-sc.github.io/mtl5/' },
            { label: 'Universal documentation', link: 'https://stillwater-sc.github.io/universal/' },
            { label: 'mp-numerics documentation', link: 'https://stillwater-sc.github.io/mp-numerics/' },
          ],
        },
      ],
    }),
  ],
});
