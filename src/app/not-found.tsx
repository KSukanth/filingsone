import SiteLayout from './(site)/layout';
import SiteNotFound from './(site)/not-found';

/** Unmatched URLs: render the 404 inside the normal site chrome. */
export default function NotFound() {
  return (
    <SiteLayout>
      <SiteNotFound />
    </SiteLayout>
  );
}
