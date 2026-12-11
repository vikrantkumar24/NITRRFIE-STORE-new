import type { Collection } from '../types/store.ts';

export const COLLECTIONS: Collection[] = [
  {
    id: 'col-outerwear',
    title: 'Varsity Outerwear',
    subtitle: 'Bombers, Hoodies & Technical Shells',
    description:
      'Heavyweight collegiate varsity bombers, embroidered hoodies, and all-weather technical shells crafted for NIT Raipur winters and alumni chapters.',
    badge: 'Flagship Series',
    image: '/images/catalog/normalized/ecell-varsity-jacket.png',
    itemCount: 3,
    accentColor: '#BE2D09',
    featuredClub: 'E-Cell NITRR',
    categoryFilter: 'Outerwear',
  },
  {
    id: 'col-essentials',
    title: 'Campus Essentials',
    subtitle: 'Heavyweight Oversized & Heritage Tees',
    description:
      '240 GSM combed cotton oversized silhouettes, architectural graphics, and classic collegiate polos celebrating NIT Raipur heritage.',
    badge: 'Core Drop',
    image: '/images/catalog/normalized/nitrr-white-architecture-01-tee.jpg',
    itemCount: 7,
    accentColor: '#18181B',
    featuredClub: 'NIT Raipur Heritage',
    categoryFilter: 'Campus Essentials',
  },
  {
    id: 'col-tech-societies',
    title: 'Technical Societies',
    subtitle: 'Robotix & TCP CodeUtsava Editions',
    description:
      'Limited-edition hackathon drops, cyberpunk mecha hoodies, and pixel-art coder tees engineered with NIT Raipur technical committees.',
    badge: 'Tech Editions',
    image: '/images/catalog/normalized/robotix-cyberpunk-hoodie-front.jpg',
    itemCount: 4,
    accentColor: '#1D4ED8',
    featuredClub: 'Robotix & TCP',
    categoryFilter: 'Technical Societies',
  },
  {
    id: 'col-club-drops',
    title: 'Club Drops',
    subtitle: 'Innovation Cell & Think India',
    description:
      'Motorsport-inspired Innovation Cell graphic drops and Think India executive tees built for campus events and society cohorts.',
    badge: 'Society Collabs',
    image: '/images/catalog/normalized/think-india-mocha-tee.png',
    itemCount: 5,
    accentColor: '#B45309',
    featuredClub: 'Innovation Cell',
    categoryFilter: 'Club Drops',
  },
  {
    id: 'col-accessories',
    title: 'Accessories & Gear',
    subtitle: 'Bottles, Mugs, Caps & Enamel Pins',
    description:
      'Everyday collegiate keepsakes including smart temperature bottles, stoneware mugs, embroidered caps, and official institute seal badges.',
    badge: 'Campus Gear',
    image: '/images/catalog/normalized/nitrr-temp-smart-bottle.jpg',
    itemCount: 5,
    accentColor: '#15803D',
    featuredClub: 'NIT Raipur Gear',
    categoryFilter: 'Accessories',
  },
];
