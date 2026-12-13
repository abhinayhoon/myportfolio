# Abhinay Pratap Singh

[abhinayps.me](https://abhinayps.me) uses React, TypeScript and Vite. The production build prerenders the homepage, case studies, sitemap and error page.

## Local preview

Use Node.js 22.12+ or 24 and npm. Run these commands from the project directory.

```sh
npm ci
npm run lint
npm test
npm run preview
```

Open [localhost:4173](http://localhost:4173/). The test command builds the production site and checks the motion model, route metadata and local assets. Use `npm run dev` for development. Vercel builds with `npm run build` and serves `dist`. The legacy `/radiohai/` redirect is configured in `vercel.json`.

## Editing

- Project content and previews are in `src/data/projects.ts` and `public/work/`.
- The academic timeline lives in `src/components/EducationSection.tsx`. Credentials and profile links live in `src/data/`.
- `src/motion/choreography.ts` selects the fixed scenes for large fine-pointer screens. The native layout in `src/responsive.css` covers touch, short viewports, reduced motion and data saving.
- Font licenses accompany the local fonts. Microsoft Learn badge thumbnails correspond to the linked training modules. The standalone Python roadmap retains its license in `public/PythonRoadmap/`.

The build retrieves the existing résumé from the production domain and verifies its SHA-256 digest. For offline builds place the PDF in `public/AbhinayPratapSingh_Resume.pdf`. Update the digest in `scripts/resume.mjs` when replacing it.
