import os from 'os';

// This computer's network addresses, so the dev site also works when opened by IP
// (the "Network:" URL printed by `next dev`, or from a phone on the same Wi-Fi).
const lanAddresses = Object.values(os.networkInterfaces())
  .flat()
  .filter((net) => net && net.family === 'IPv4' && !net.internal)
  .map((net) => net.address);

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['127.0.0.1', ...lanAddresses],
};

export default nextConfig;
