import { images } from './images'

// ========== Gallery categories ==========

export const galleryCategories = [
  { id: 'food', label: 'Food' },
  { id: 'interior', label: 'Interior' },
  { id: 'chef', label: 'Chef' },
  { id: 'atmosphere', label: 'Atmosphere' },
  { id: 'details', label: 'Details' },
]

// ========== Gallery images ==========
// layout controls the tile size in the grid: square | tall | wide | large

export const galleryData = [
  { id: 'g-1', category: 'interior', src: images.diningRoom, alt: 'Main dining room with warm pendant lights', layout: 'large' },
  { id: 'g-2', category: 'food', src: images.trufflePasta, alt: 'Truffle pasta served on a white plate', layout: 'square' },
  { id: 'g-3', category: 'chef', src: images.chefCooking, alt: 'Chef preparing a dish in the kitchen', layout: 'tall' },
  { id: 'g-4', category: 'details', src: images.espresso, alt: 'A freshly pulled espresso', layout: 'square' },
  { id: 'g-5', category: 'food', src: images.beefTenderloin, alt: 'Beef tenderloin with glazed vegetables', layout: 'wide' },
  { id: 'g-6', category: 'atmosphere', src: images.guestsDining, alt: 'Guests sharing dinner together', layout: 'square' },
  { id: 'g-7', category: 'interior', src: images.terrace, alt: 'Bright dining space with large windows', layout: 'tall' },
  { id: 'g-8', category: 'food', src: images.lavaCake, alt: 'Chocolate lava cake with gelato', layout: 'square' },
  { id: 'g-9', category: 'chef', src: images.chef, alt: 'Our head chef at the pass', layout: 'square' },
  { id: 'g-10', category: 'details', src: images.tableSetting, alt: 'Elegant table setting with linen napkins', layout: 'wide' },
  { id: 'g-11', category: 'atmosphere', src: images.diningRoomWarm, alt: 'Warm evening light in the dining room', layout: 'square' },
  { id: 'g-12', category: 'food', src: images.grilledSalmon, alt: 'Grilled salmon with seasonal vegetables', layout: 'square' },
  { id: 'g-13', category: 'interior', src: images.fineDining, alt: 'Fine dining tables set for the evening', layout: 'wide' },
  { id: 'g-14', category: 'chef', src: images.kitchen, alt: 'Open kitchen during service', layout: 'square' },
  { id: 'g-15', category: 'details', src: images.cappuccino, alt: 'Cappuccino with latte art', layout: 'wide' },
]