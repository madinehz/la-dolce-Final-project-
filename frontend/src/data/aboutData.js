import { images } from './images'

// ========== About page content ==========

export const storyMilestones = [
  { year: '2014', text: 'La Dolce opens as a twelve-table trattoria on Gourmet Street.' },
  { year: '2019', text: 'The dining room grows and our open kitchen takes centre stage.' },
  { year: 'Today', text: 'A team of thirty sharing seasonal Italian cooking every day.' },
]

export const philosophyValues = [
  {
    id: 'ingredients',
    icon: 'leaf',
    title: 'Fresh Ingredients',
    text: 'Seasonal produce from local farms, delivered every morning.',
  },
  {
    id: 'taste',
    icon: 'utensils',
    title: 'Exceptional Taste',
    text: 'Classic techniques, cooked with patience and precision.',
  },
  {
    id: 'atmosphere',
    icon: 'lamp',
    title: 'Warm Atmosphere',
    text: 'A calm, elegant room designed for long conversations.',
  },
  {
    id: 'company',
    icon: 'users',
    title: 'Great Company',
    text: 'Hospitality that makes every guest feel at home.',
  },
]

export const chef = {
  name: 'Chef Marco Bellini',
  role: 'Executive Chef',
  image: images.chefCooking,
  bio: [
    'With over twenty years of experience and a passion for culinary art, our chef brings creativity and excellence to every plate.',
    'Trained in Florence and Milan, Marco cooks with the seasons and keeps his menu short, honest and full of flavour.',
  ],
}

export const atmosphereHighlights = [
  {
    id: 'dining-room',
    title: 'The Dining Room',
    text: 'Soft light, linen tables and a room that slows the evening down.',
    image: images.diningRoomWarm,
  },
  {
    id: 'coffee-bar',
    title: 'The Coffee Bar',
    text: 'House-roasted espresso, fresh juices and desserts made in our kitchen.',
    image: images.espresso,
  },
  {
    id: 'private-dining',
    title: 'Private Dining',
    text: 'An intimate space for celebrations of up to twenty guests.',
    image: images.fineDining,
  },
]