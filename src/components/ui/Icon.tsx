import {
  BadgeCheck, BookOpenCheck, Briefcase, Building2, ClipboardCheck, Compass, Factory, FolderCheck, HandCoins, Handshake,
  Landmark, LayoutGrid, LifeBuoy, MessagesSquare, Network, ReceiptIndianRupee, Rocket, Scale, ShieldCheck, Ship, Store, User,
  type LucideIcon, type LucideProps,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  BadgeCheck, BookOpenCheck, Briefcase, Building2, ClipboardCheck, Compass, Factory, FolderCheck, HandCoins, Handshake,
  Landmark, LayoutGrid, LifeBuoy, MessagesSquare, Network, ReceiptIndianRupee, Rocket, Scale, ShieldCheck, Ship, Store, User,
};

/** Renders a Lucide icon by name (names come from content files). */
export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Component = icons[name] ?? LayoutGrid;
  return <Component aria-hidden="true" strokeWidth={1.75} {...props} />;
}
