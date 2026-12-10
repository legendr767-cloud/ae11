export default function robots() {
  return { rules: { userAgent: "*", disallow: ["/admin", "/login"] }, sitemap: `${process.env.SITE_URL ?? "http://localhost:3000"}/sitemap.xml` };
}
