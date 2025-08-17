import { DeviceCategory } from '@/types/device';

export const deviceCategories: DeviceCategory[] = [
  {
    type: 'tv',
    label: 'Television',
    icon: 'Tv',
    description: 'Smart TVs and displays',
  },
  {
    type: 'air-conditioner',
    label: 'Air Conditioner',
    icon: 'Snowflake',
    description: 'Climate control systems',
  },
  {
    type: 'sound-system',
    label: 'Sound System',
    icon: 'Volume2',
    description: 'Audio and music systems',
  },
  {
    type: 'smart-light',
    label: 'Smart Light',
    icon: 'Lightbulb',
    description: 'Intelligent lighting',
  },
  {
    type: 'fan',
    label: 'Fan',
    icon: 'Fan',
    description: 'Ceiling and tower fans',
  },
  {
    type: 'projector',
    label: 'Projector',
    icon: 'Projector',
    description: 'Home theater projectors',
  },
];
