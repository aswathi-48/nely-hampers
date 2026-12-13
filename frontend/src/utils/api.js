// Backend address. In the browser it follows whatever host the site was opened on
// (localhost or a network IP), so both work. Set NEXT_PUBLIC_API_URL to override.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' ? `http://${window.location.hostname}:5000` : 'http://localhost:5000');
