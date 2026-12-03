import { privacy } from '@/content/legal';
import { pageMetadata } from '@/lib/cms/seo';
import { renderLegal } from '../legal-render';

export const revalidate = 300;
export function generateMetadata() {
  return pageMetadata({ path: '/privacy-policy', title: 'Privacy Policy', description: 'How FilingsOne collects, uses and protects personal data submitted through this website.' });
}
export default function Page() {
  return renderLegal('Privacy Policy', '/privacy-policy', privacy);
}
