import { SITE } from '@/lib/config';
export default function robots() { return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/portal', '/auth'] }, sitemap: SITE + '/sitemap.xml' }; }
