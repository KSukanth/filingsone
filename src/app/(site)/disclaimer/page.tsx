import { disclaimer } from '@/content/legal';
import { pageMetadata } from '@/lib/cms/seo';
import { renderLegal } from '../legal-render';

export const revalidate = 300;
export function generateMetadata() {
  return pageMetadata({ path: '/disclaimer', title: 'Disclaimer', description: 'Disclaimer for information published on the FilingsOne website.' });
}
export default function Page() {
  return renderLegal('Disclaimer', '/disclaimer', disclaimer);
}
