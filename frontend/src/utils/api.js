// Backend address. In the browser it follows whatever host the site was opened on
// (localhost or a network IP), so both work. Set NEXT_PUBLIC_API_URL to override.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' ? `http://${window.location.hostname}:5000` : 'http://localhost:5000');

// Uploaded images may be saved with the development address; point them at the current backend.
export const imageSrc = (url) => url?.replace(/^(http:\/\/localhost:5000)?(?=\/uploads\/)/, API_URL);
