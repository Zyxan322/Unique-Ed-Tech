# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Deploy to Vercel

This project uses TanStack Start with Nitro's Vercel preset. Import `Zyxan322/Unique-Ed-Tech` in Vercel; `vercel.json` declares the TanStack Start framework, and `bun.lock` lets Vercel select Bun.

Use `bun run build` as the build command and leave the output directory on automatic detection. Do not configure this as a static site: Vercel needs the server output for TanStack Start routes.

Configure these secrets in Vercel Project Settings before using the CMS:

- `DATABASE_URL`: Neon PostgreSQL connection string.
- `CMS_SETUP_TOKEN`: One-time token used to create the first administrator.
- `ADMIN_SETUP_EMAIL`: Initial administrator email.
- `ADMIN_SETUP_PASSWORD`: Initial administrator password (at least 12 characters).
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Required for media uploads.
- `CLOUDINARY_FOLDER`: Optional upload folder name.
- `VITE_SITE_URL`: Optional public site URL.

Open `/admin/login`, choose "First-time secure setup", and enter the setup token and administrator details. Remove or rotate `CMS_SETUP_TOKEN` after setup.

The CMS allows one primary administrator account. Update its name, login email, and password from the **Admin Account** panel; changes require the current password and sign out other active sessions.

In the page editor, **Restore defaults** replaces the selected section’s saved draft with its original seeded content; publish separately to make that reset live.

In the **Media Library** and **Manage Pages**, image uploads and replacements are limited to 1 MB. Media Library replacements update the URL in saved and published page content, sections, and site settings. Cloudinary must be configured for uploads and replacements.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
