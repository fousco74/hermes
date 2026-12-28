import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Ancienne route du board des réclamations, renommée « Cases » (voir docs/inventaire-pages.md).
      // Temporaire (307) tant que la nomenclature des routes n'est pas figée.
      { source: "/reclamations", destination: "/cases", permanent: false },
    ];
  },
};

export default nextConfig;
