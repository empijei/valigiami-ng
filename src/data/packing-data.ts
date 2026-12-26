export type Temperature = 'very_cold' | 'cold' | 'normal' | 'hot';
export type ClothesStyle = 'M' | 'F' | 'M|F';

export interface WeatherCoefficient {
  very_cold?: number;
  cold?: number;
  hot?: number;
  rain?: number;
}

export interface TravelTypes {
  [index: string]: number;
}

export interface Waypoint {
  day: number;
  count: number;
}

export interface GenderCoefficient {
  M?: number;
  F?: number;
}

export interface ItemDefinition {
  name: string;
  waypoints?: Waypoint[];
  gender?: GenderCoefficient;
  only_if?: string[];
  weatherCoefficient?: WeatherCoefficient;
  travel_types?: TravelTypes;
}

export interface ClusterDefinition {
  name: string;
  items: ItemDefinition[];
  travel_tags?: string[];
}

export interface ComputedItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  rawQuantity: number;
  isReminder: boolean;
}

export interface ComputedCategory {
  name: string;
  items: ComputedItem[];
}

export interface ModifierGroup {
  label: string;
  options: readonly string[];
}

export const TEMPERATURE_OPTIONS: readonly {
  value: Temperature;
  label: string;
  hint: string;
}[] = [
  { value: 'very_cold', label: 'Freezing', hint: '< 0°C' },
  { value: 'cold', label: 'Cold', hint: '0–15°C' },
  { value: 'normal', label: 'Room temperature', hint: '15–25°C' },
  { value: 'hot', label: 'Hot', hint: '> 25°C' },
];

export const CLOTHES_STYLE_OPTIONS: readonly {
  value: ClothesStyle;
  label: string;
}[] = [
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
  { value: 'M|F', label: 'Both' },
];

export const MODIFIER_GROUPS: readonly ModifierGroup[] = [
  { label: 'Destination', options: ['abroad'] },
  { label: 'Accommodation', options: ['camping', 'hotel', 'apartment'] },
  { label: 'Purpose', options: ['leisure', 'work'] },
  { label: 'Activities', options: ['sport', 'snow', 'tech', 'swim', 'hiking'] },
  { label: 'Setting', options: ['mountain', 'sea', 'city'] },
];

export function getModifiers(): string[] {
  return MODIFIER_GROUPS.flatMap((group) => [...group.options]);
}

export function compute(
  temperature: Temperature,
  rain: boolean,
  clothes: ClothesStyle,
  days: number,
  modifiers: Set<string>,
): ComputedItem[] {
  const result: ComputedItem[] = [];
  if (days <= 0) {
    return result;
  }

  for (const cluster of DATA) {
    if (cluster.travel_tags && cluster.travel_tags.length > 0) {
      const hasTag = cluster.travel_tags.some((tag) => modifiers.has(tag));
      if (!hasTag) {
        continue;
      }
    }

    for (const item of cluster.items) {
      if (!matchOnlyIf(item, temperature, rain, modifiers)) {
        continue;
      }

      const { quantity: baseQty, isReminder } = calcBase(item, days);
      let qty = baseQty;
      qty = applyGender(qty, item, clothes);
      qty = applyWeather(qty, item, temperature, rain);
      qty = applyTravelTypes(qty, item, modifiers);

      const rounded = Math.round(qty);
      if (rounded <= 0) {
        continue;
      }

      result.push({
        id: `${cluster.name}::${item.name}`,
        name: item.name,
        category: cluster.name,
        quantity: rounded,
        rawQuantity: qty,
        isReminder,
      });
    }
  }

  return result;
}

export function computeByCategory(
  temperature: Temperature,
  rain: boolean,
  clothes: ClothesStyle,
  days: number,
  modifiers: Set<string>,
): ComputedCategory[] {
  const flat = compute(temperature, rain, clothes, days, modifiers);
  const grouped = new Map<string, ComputedItem[]>();
  for (const item of flat) {
    const list = grouped.get(item.category);
    if (list) {
      list.push(item);
    } else {
      grouped.set(item.category, [item]);
    }
  }
  return Array.from(grouped.entries()).map(([name, items]) => ({ name, items }));
}

function calcBase(
  item: ItemDefinition,
  days: number,
): { quantity: number; isReminder: boolean } {
  if (days <= 0) {
    return { quantity: 0, isReminder: false };
  }

  if (!item.waypoints || item.waypoints.length === 0) {
    return { quantity: 1, isReminder: true };
  }

  const last = item.waypoints[item.waypoints.length - 1];
  if (last.day < days) {
    return { quantity: last.count, isReminder: false };
  }

  let prev: Waypoint = { day: 0, count: 0 };
  let next: Waypoint = { day: 0, count: 0 };
  for (const waypoint of item.waypoints) {
    next = waypoint;
    if (prev.day <= days && days <= next.day) {
      break;
    }
    prev = next;
  }

  const slotDays = next.day - prev.day;
  if (slotDays === 0) {
    return { quantity: next.count, isReminder: false };
  }

  const additionalDays = days - prev.day;
  const slope = next.count - prev.count;
  const position = additionalDays / slotDays;
  return { quantity: prev.count + position * slope, isReminder: false };
}

function matchOnlyIf(
  item: ItemDefinition,
  temp: Temperature,
  rain: boolean,
  modifiers: Set<string>,
): boolean {
  if (!item.only_if || item.only_if.length === 0) {
    return true;
  }
  if (item.only_if.includes('rain') && rain) {
    return true;
  }
  if (item.only_if.includes(temp)) {
    return true;
  }
  return item.only_if.some((cond) => modifiers.has(cond));
}

function applyGender(
  quantity: number,
  item: ItemDefinition,
  clothes: ClothesStyle,
): number {
  const gender = item.gender;
  if (!gender) {
    return quantity;
  }
  let next = quantity;
  if (clothes === 'M' && gender.M) {
    next += next * gender.M;
  }
  if (clothes === 'F' && gender.F) {
    next += next * gender.F;
  }
  return next;
}

function applyWeather(
  quantity: number,
  item: ItemDefinition,
  temp: Temperature,
  rain: boolean,
): number {
  const weather = item.weatherCoefficient;
  if (!weather) {
    return quantity;
  }
  let next = quantity;
  if (temp === 'hot' && weather.hot) {
    next += next * weather.hot;
  }
  if (temp === 'cold' && weather.cold) {
    next += next * weather.cold;
  }
  if (temp === 'very_cold' && weather.very_cold) {
    next += next * weather.very_cold;
  }
  if (rain && weather.rain) {
    next += next * weather.rain;
  }
  return next;
}

function applyTravelTypes(
  quantity: number,
  item: ItemDefinition,
  modifiers: Set<string>,
): number {
  const travelTypes = item.travel_types;
  if (modifiers.size === 0 || !travelTypes) {
    return quantity;
  }
  let next = quantity;
  for (const mod of modifiers) {
    const k = travelTypes[mod];
    if (!k) {
      continue;
    }
    next += next * k;
  }
  return next;
}

const DATA: readonly ClusterDefinition[] = [
  {
    name: 'Wardrobe',
    items: [
      {
        name: 'Underwear',
        waypoints: [
          { day: 1, count: 1 },
          { day: 15, count: 15 },
        ],
      },
      {
        name: 'Socks',
        waypoints: [
          { day: 1, count: 1 },
          { day: 15, count: 15 },
        ],
        weatherCoefficient: {
          hot: -0.4,
          very_cold: 0.2,
        },
      },
      {
        name: 'Pajamas',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
          { day: 12, count: 2 },
          { day: 16, count: 3 },
        ],
      },
      {
        name: 'Bra',
        waypoints: [
          { day: 1, count: 1 },
          { day: 18, count: 4 },
        ],
        weatherCoefficient: {
          hot: 0.1,
        },
        travel_types: {
          sea: -0.3,
          camping: 0.2,
        },
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'T-Shirts',
        waypoints: [
          { day: 1, count: 1 },
          { day: 15, count: 6 },
          { day: 20, count: 10 },
        ],
        weatherCoefficient: {
          hot: 0.2,
          rain: 0.1,
        },
        travel_types: {
          sea: -0.3,
          camping: 0.2,
          work: -0.5,
        },
      },
      {
        name: 'Shirt or formal clothes',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
          { day: 15, count: 4 },
        ],
        travel_types: {
          mountain: -0.3,
          camping: -1,
          city: 0.2,
          work: 1,
        },
      },
      {
        name: 'Sweater',
        waypoints: [
          { day: 1, count: 1 },
          { day: 20, count: 3 },
        ],
        weatherCoefficient: {
          hot: -0.3,
          cold: 0.2,
          very_cold: 0.3,
        },
        travel_types: {
          city: 0.2,
        },
      },
      {
        name: 'Skirt or dress',
        waypoints: [
          { day: 1, count: 1 },
          { day: 20, count: 3 },
        ],
        weatherCoefficient: {
          hot: 0.3,
          cold: -0.5,
          very_cold: -1.0,
          rain: -0.5,
        },
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Shorts',
        waypoints: [
          { day: 1, count: 1 },
          { day: 18, count: 3 },
        ],
        weatherCoefficient: {
          hot: 0.3,
          cold: -1.0,
          very_cold: -1.0,
          rain: -0.2,
        },
        travel_types: {
          work: -0.6,
        },
        gender: {
          M: 0.0,
          F: -0.6,
        },
      },
      {
        name: 'Pants',
        waypoints: [
          { day: 1, count: 1 },
          { day: 5, count: 2 },
          { day: 15, count: 4 },
        ],
        weatherCoefficient: {
          hot: -0.5,
          very_cold: 0.1,
          rain: 0.2,
        },
        travel_types: {
          sea: -0.3,
        },
        gender: {
          M: 0.0,
          F: -0.5,
        },
      },
      {
        name: 'Shoes or Sandals',
        waypoints: [
          { day: 1, count: 1 },
          { day: 20, count: 3 },
        ],
        weatherCoefficient: {
          rain: 0.2,
        },
        travel_types: {
          city: 0.3,
        },
        gender: {
          M: 0.0,
          F: 0.3,
        },
      },
      {
        name: 'Jacket or Coat',
        waypoints: [
          { day: 1, count: 1 },
          { day: 20, count: 2 },
        ],
        travel_types: {
          mountain: 0.3,
          sea: -0.3,
        },
      },
    ],
  },
  {
    name: 'Utilities',
    items: [
      {
        name: 'Tie',
        waypoints: [
          { day: 1, count: 1 },
          { day: 12, count: 2 },
        ],
        travel_types: {
          work: 1.0,
        },
        gender: {
          M: 0.0,
          F: -1.0,
        },
      },
      {
        name: 'Belt',
        waypoints: [
          { day: 1, count: 1 },
          { day: 20, count: 3 },
        ],
      },
      { name: 'Jewelry' },
      { name: 'Sunglasses' },
      { name: 'Hat' },
      {
        name: 'Gloves',
        weatherCoefficient: {
          hot: -1.0,
        },
        only_if: ['cold', 'very_cold'],
      },
      {
        name: 'Purse',
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Small backpack',
        gender: {
          M: 0.0,
          F: -1.0,
        },
      },
      {
        name: 'Briefcase',
        only_if: ['work'],
      },
    ],
  },
  {
    name: 'Must not forget',
    items: [
      { name: 'Phone and Charger' },
      { name: 'Travel documents and Documents' },
      { name: 'Cash and credit cards' },
      { name: 'Paper and Pen' },
      { name: 'Emergency kit' },
      {
        name: 'Bedsheets',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
        only_if: ['apartment'],
      },
      {
        name: 'Umbrella or Raincoat',
        only_if: ['rain'],
      },
      {
        name: 'Sunscreen',
        only_if: ['mountain', 'sea'],
      },
      {
        name: 'Mosquitoes repellent',
        only_if: ['hot'],
      },
    ],
  },
  {
    name: 'Bathroom',
    items: [
      {
        name: 'Bathrobe',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
        travel_types: {
          hotel: -1.0,
        },
        only_if: ['apartment', 'camping'],
      },
      {
        name: 'Towel',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
        only_if: ['apartment', 'camping'],
      },
      {
        name: 'Slippers',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      {
        name: 'Hair drier',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
        only_if: ['apartment', 'camping'],
      },
      {
        name: 'Soap',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
        only_if: ['apartment', 'camping'],
      },
      {
        name: 'Shampoo',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      {
        name: 'Hair conditioner',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      {
        name: 'Perfume',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      {
        name: 'Deodorant',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      { name: 'Glasses' },
      { name: 'Contact lenses' },
      {
        name: 'Toothbrush and Toothpaste',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      {
        name: 'Floss',
        waypoints: [
          { day: 1, count: 0 },
          { day: 2, count: 1 },
        ],
      },
      { name: 'Contraceptives' },
      { name: 'Tissues' },
      { name: 'Medicines' },
      {
        name: 'Nail clipper',
        waypoints: [
          { day: 1, count: 0 },
          { day: 4, count: 1 },
        ],
      },
      {
        name: 'Comb',
        waypoints: [
          { day: 1, count: 0 },
          { day: 1, count: 1 },
        ],
      },
      {
        name: 'Brush',
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Razor',
        waypoints: [
          { day: 1, count: 0 },
          { day: 1, count: 1 },
        ],
      },
      {
        name: 'Shaving foam',
        waypoints: [
          { day: 1, count: 0 },
          { day: 1, count: 1 },
        ],
        gender: {
          M: 0.0,
          F: -1.0,
        },
      },
      {
        name: 'Aftershave',
        waypoints: [
          { day: 1, count: 0 },
          { day: 1, count: 1 },
        ],
        gender: {
          M: 0.0,
          F: -1.0,
        },
      },
      {
        name: 'Mirror',
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Hair bands and Hairpins',
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Makeup',
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Shaving kit',
        waypoints: [
          { day: 1, count: 0 },
          { day: 4, count: 1 },
        ],
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Tampons',
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
    ],
  },
  {
    name: 'Tech',
    items: [
      { name: 'Laptop and charger' },
      { name: 'Tablet and charger' },
      { name: 'Ebook reader' },
      { name: 'USB drive' },
      { name: 'Headset' },
      { name: 'Power Pack' },
    ],
    travel_tags: ['tech'],
  },
  {
    name: 'Abroad',
    items: [
      { name: 'Passport' },
      { name: 'Medical insurance' },
      { name: 'Medical certificates' },
      { name: 'Vaccinations certificates' },
      { name: 'Transparent envelopes' },
      { name: 'Dictionary' },
      { name: 'Mobile data plan' },
      { name: 'Power socket adapter' },
      { name: 'Foreign currency cash' },
    ],
    travel_tags: ['abroad'],
  },
  {
    name: 'Swim',
    items: [
      {
        name: 'Swimsuit',
        waypoints: [
          { day: 1, count: 1 },
          { day: 15, count: 4 },
        ],
      },
      {
        name: 'Beach clothes',
        waypoints: [{ day: 1, count: 1 }],
        gender: {
          M: -1.0,
          F: 0.0,
        },
      },
      {
        name: 'Beach towel',
        waypoints: [
          { day: 1, count: 1 },
          { day: 15, count: 2 },
        ],
      },
      { name: 'Books and Magazines' },
      { name: 'Playing cards' },
      { name: 'Beach Slippers' },
      { name: 'After sun lotion' },
      { name: 'Beach bag' },
    ],
    travel_tags: ['swim'],
  },
  {
    name: 'Hiking',
    items: [
      {
        name: 'Thermic clothes',
        weatherCoefficient: {
          hot: -1.0,
        },
      },
      { name: 'Hiking socks' },
      { name: 'K-WAY' },
      { name: 'Walking sticks' },
      { name: 'Hiking boots' },
      { name: 'Flask' },
      { name: 'Mountain Backpack' },
      { name: 'Swiss-army knife' },
      { name: 'Fanny pack' },
    ],
    travel_tags: ['hiking'],
  },
  {
    name: 'Camping',
    items: [
      { name: 'Sleeping bag' },
      { name: 'Sheet bag' },
      { name: 'Tent' },
      { name: 'Torch' },
      { name: 'Lantern' },
      { name: 'Portable kitchen' },
      { name: 'Lunch and food' },
      { name: 'Thermal bag' },
      { name: 'Hiking Flask' },
      { name: 'Toilet paper' },
    ],
    travel_tags: ['camping'],
  },
  {
    name: 'Sport',
    items: [
      { name: 'Sport shoes' },
      {
        name: 'Thermic clothes',
        weatherCoefficient: {
          hot: -1.0,
        },
      },
      { name: 'Sport suit' },
      { name: 'Sport jacket' },
      { name: 'Towel' },
      { name: 'Sport Flask' },
    ],
    travel_tags: ['sport'],
  },
  {
    name: 'Snow Sport',
    items: [
      { name: 'Snow canes' },
      { name: 'Skis' },
      { name: 'Snowboard' },
      { name: 'Ski Shoes' },
      { name: 'Helmet' },
      { name: 'Ski mask' },
      { name: 'Ski suit' },
      { name: 'Ski gloves' },
      { name: 'Ski socks' },
      { name: 'After-ski shoes' },
      { name: 'Snow Shoes' },
      { name: 'Hiking backpack' },
    ],
    travel_tags: ['snow'],
  },
];
