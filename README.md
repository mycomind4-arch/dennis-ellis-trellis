# Dennis Ellis Trellis

A handcrafted-redwood-trellis storefront for Humboldt County, California.

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

The site is configured for a static export. Next.js writes the deployable site to `out/`.

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `out`
- Node.js: 22

The contact section is currently a front-end request form; connect a verified mail/form endpoint before accepting customer inquiries in production.
