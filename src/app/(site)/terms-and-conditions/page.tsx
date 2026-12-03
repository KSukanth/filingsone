import { terms } from '@/content/legal';
import { pageMetadata } from '@/lib/cms/seo';
import { renderLegal } from '../legal-render';

export const revalidate = 300;
export function generateMetadata() {
  return pageMetadata({ path: '/terms-and-conditions', title: 'Terms & Conditions', description: 'Terms and conditions for using the FilingsOne website.' });
}
export default function Page() {
  return renderLegal('Terms & Conditions', '/terms-and-conditions', terms);
}
