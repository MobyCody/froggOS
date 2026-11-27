# froggOS

A frog-themed, single-page career terminal built with React, TypeScript, and Vite.

## Development

Requires a Node.js version supported by Vite. Run:

```sh
npm install
npm run dev
```

Run `npm test`, `npm run lint`, and `npm run build` to verify changes. The production files are generated in `dist`.

## Personalize

Edit `src/content.ts` to update the about text and set your full LinkedIn profile URL. Until a URL is provided, the command explicitly reports that it is not configured.

The filesystem, login, and password are a fictional client-side puzzle. They are publicly visible in the shipped site and must never protect sensitive information. Achievements and login state last only for the current page visit.

## Publish

Build the site and upload the **contents** of `dist` to the directory served by your domain on STRATO. The build uses relative asset URLs, so it can also work in a subdirectory. The precise upload method and document root depend on your STRATO package; check its hosting dashboard and documentation. Enable HTTPS and verify the site on a phone.

Create a QR code pointing to the final HTTPS URL using your preferred QR generator, then scan it on a phone and test the terminal and LinkedIn link.
