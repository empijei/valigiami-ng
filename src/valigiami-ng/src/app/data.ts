export function compute(
  temperature: string,
  rain: boolean,
  clothes: string,
  days: number,
  modifiers: Set<string>,
) {
  console.log({ temperature, rain, clothes, days, modifiers });
  const ret: Item[] = [];
  for (const c of DATA) {
    // Skip if category is not selected
    if (c.travel_tags && c.travel_tags.length != 0) {
      let found = false;
      for (const t of c.travel_tags) {
        if (modifiers.has(t)) {
          found = true;
          break;
        }
      }
      if (!found) {
        continue;
      }
    }
    // Process items
    for (const i of c.items) {
      calcBase(i, days);
      // Apply conditionals "only_if": remove non-matches
      if (!matchOnlyIf(i, temperature, rain, modifiers)) {
        continue;
      }

      // MODIFIERS: v += v*k
      applyGender(i, clothes);
      applyWeather(i, temperature, rain);
      applyTravelTypes(i, modifiers);

      if (!i.quantity) {
        continue;
      }
      ret.push(i);
    }
  }
  return ret;
}

function calcBase(i: Item, days: number) {
  i.quantity = 0;
  if (days <= 0) {
    return;
  }

  if (!i.waypoints || i.waypoints.length === 0) {
    i.hide_quantity = true;
    i.quantity = 1;
    return;
  }

  const last = i.waypoints[i.waypoints.length - 1];
  if (last.day < days) {
    i.quantity = last.count;
    return;
  }

  let prev = { day: 0, count: 0 };
  let next = { day: 0, count: 0 };
  for (const w of i.waypoints) {
    next = w;
    if (prev.day <= days && days <= next.day) {
      break;
    }
    prev = next;
  }
  const baseValue = prev.count;
  const additionalDays = days - prev.day;
  const slotDays = next.day - prev.day;
  const slope = next.count - prev.count;
  const position = additionalDays / slotDays;
  const qty = baseValue + position * slope;
  i.quantity = qty;
}

function matchOnlyIf(i: Item, temp: string, rain: boolean, mod: Set<string>) {
  if (!i.only_if || i.only_if.length === 0) {
    return true;
  }
  if (i.only_if.includes('rain') && rain === true) {
    return true;
  }
  if (i.only_if.includes(temp)) {
    return true;
  }
  for (const c of i.only_if) {
    if (mod.has(c)) {
      return true;
    }
  }
  return false;
}

function applyGender(i: Item, clothes: string) {
  const gender = i.gender;
  if (!gender) {
    return;
  }
  if (clothes === 'M' && gender.M) {
    i.quantity! += i.quantity! * gender.M;
  }
  if (clothes === 'F' && gender.F) {
    i.quantity! += i.quantity! * gender.F;
  }
}

function applyWeather(i: Item, temp: string, rain: boolean) {
  const weather = i.weatherCoefficient;
  if (!weather) {
    return;
  }
  if (temp === 'hot' && weather.hot) {
    i.quantity! += i.quantity! * weather.hot;
  }
  if (temp === 'cold' && weather.cold) {
    i.quantity! += i.quantity! * weather.cold;
  }
  if (temp === 'very_cold' && weather.very_cold) {
    i.quantity! += i.quantity! * weather.very_cold;
  }
  if (rain && weather.rain) {
    i.quantity! += i.quantity! * weather.rain;
  }
}

function applyTravelTypes(i: Item, mods: Set<string>) {
  const tt = i.travel_types;
  if (mods.size === 0 || !tt) {
    return;
  }
  for (const m of mods) {
    const k = tt[m];
    if (!k) {
      continue;
    }
    i.quantity! += i.quantity! * k;
  }
}

export function getModifiers() {
  const modifiers: string[] = ['abroad'];
  const accommodations: string[] = ['camping', 'hotel', 'apartment'];
  const reason: string[] = ['leisure', 'work'];
  const activities: string[] = ['sport', 'snow', 'tech', 'swim', 'hiking',];
  const places: string[] = ['mountain', 'sea', 'city'];
  const allModifiers: string[] = [
    ...modifiers,
    ...accommodations,
    ...reason,
    ...activities,
    ...places,
  ];
  return modifiers;
}


// DATA

interface WeatherCoefficient {
  very_cold?: number;
  cold?: number;
  hot?: number;
  rain?: number;
}

interface TravelTypes {
  [index: string]: number;
  /*
  hotel
  sea
  camping
  work
  city
  mountain
  */
}

interface Waypoint {
  day: number;
  count: number;
}

interface Gender {
  M?: number;
  F?: number;
}

interface Item {
  name: string;
  waypoints?: Waypoint[];

  gender?: Gender;
  if?: string[];
  only_if?: string[];
  weatherCoefficient?: WeatherCoefficient;
  travel_types?: TravelTypes;

  quantity?: number;
  hide_quantity?: boolean;
}

interface Cluster {
  name: string;
  items: Item[];
  travel_tags?: string[];
}

const DATA: Cluster[] = [
  {
    "name": "Wardrobe",
    "items": [
      {
        "name": "Underwear",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 15 }
        ],
      },
      {
        "name": "Socks",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 15 }
        ],
        "weatherCoefficient": {
          "hot": -0.4,
          "very_cold": 0.2,
        },
      },
      {
        "name": "Pajamas",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 },
          { "day": 12, "count": 2 },
          { "day": 16, "count": 3 }
        ],
      },
      {
        "name": "Bra",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 18, "count": 4 }
        ],
        "weatherCoefficient": {
          "hot": 0.1,
        },
        "travel_types": {
          "sea": -0.3,
          "camping": 0.2
        },
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "T-Shirts",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 6 },
          { "day": 20, "count": 10 }
        ],
        "weatherCoefficient": {
          "hot": 0.2,
          "rain": 0.1
        },
        "travel_types": {
          "sea": -0.3,
          "camping": 0.2,
          "work": -0.5
        },
      },
      {
        "name": "Shirt or formal clothes",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 },
          { "day": 15, "count": 4 }
        ],
        "travel_types": {
          "mountain": -0.3,
          "camping": -1,
          "city": 0.2,
          "work": 1
        },
      },
      {
        "name": "Sweater",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 20, "count": 3 }
        ],
        "weatherCoefficient": {
          "hot": -0.3,
          "cold": 0.2,
          "very_cold": 0.3,
        },
        "travel_types": {
          "city": 0.2
        },
      },
      {
        "name": "Skirt or dress",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 20, "count": 3 }
        ],
        "weatherCoefficient": {
          "hot": 0.3,
          "cold": -0.5,
          "very_cold": -1.0,
          "rain": -0.5
        },
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Shorts",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 18, "count": 3 }
        ],
        "weatherCoefficient": {
          "hot": 0.3,
          "cold": -1.0,
          "very_cold": -1.0,
          "rain": -0.2
        },
        "travel_types": {
          "work": -0.6
        },
        "gender": {
          "M": 0.0,
          "F": -0.6
        }
      },
      {
        "name": "Pants",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 5, "count": 2 },
          { "day": 15, "count": 4 }
        ],
        "weatherCoefficient": {
          "hot": -0.5,
          "very_cold": 0.1,
          "rain": 0.2
        },
        "travel_types": {
          "sea": -0.3
        },
        "gender": {
          "M": 0.0,
          "F": -0.5
        }
      },
      {
        "name": "Shoes or Sandals",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 20, "count": 3 }
        ],
        "weatherCoefficient": {
          "rain": 0.2
        },
        "travel_types": {
          "city": 0.3
        },
        "gender": {
          "M": 0.0,
          "F": 0.3
        }
      },
      {
        "name": "Jacket or Coat",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 20, "count": 2 }
        ],
        "travel_types": {
          "mountain": 0.3,
          "sea": -0.3
        },
      }
    ],
  },
  {
    "name": "Utilities",
    "items": [
      {
        "name": "Tie",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 12, "count": 2 }
        ],
        "travel_types": {
          "work": 1.0
        },
        "gender": {
          "M": 0.0,
          "F": -1.0
        }
      },
      {
        "name": "Belt",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 20, "count": 3 }
        ],
      },
      { "name": "Jewelry" },
      { "name": "Sunglasses" },
      { "name": "Hat" },
      {
        "name": "Gloves",
        "weatherCoefficient": {
          "hot": -1.0,
        },
        "only_if": ["cold", "very_cold"],
      },
      {
        "name": "Purse",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Small backpack",
        "gender": {
          "M": 0.0,
          "F": -1.0
        }
      },
      {
        "name": "Briefcase",
        "only_if": ["work"]
      }
    ],
  },
  {
    "name": "Must not forget",
    "items": [
      { "name": "Phone and Charger" },
      { "name": "Travel documents and Documents" },
      { "name": "Cash and credit cards" },
      { "name": "Paper and Pen" },
      { "name": "Emergency kit" },
      {
        "name": "Bedsheets",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment"]
      },
      {
        "name": "Umbrella or Raincoat",
        "only_if": ["rain"]
      },
      {
        "name": "Sunscreen",
        "only_if": ["mountain", "sea"]
      },
      {
        "name": "Mosquitoes repellent",
        "only_if": ["hot"],
      }
    ],
  },
  {
    "name": "Bathroom",
    "items": [
      {
        "name": "Bathrobe",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "travel_types": {
          "hotel": -1.0
        },
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "Towel",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "Slippers",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "Hair drier",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "Soap",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "Shampoo",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "Hair conditioner",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "Perfume",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "Deodorant",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      { "name": "Glasses" },
      { "name": "Contact lenses" },
      {
        "name": "Toothbrush and Toothpaste",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "Floss",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      { "name": "Contraceptives" },
      { "name": "Tissues" },
      { "name": "Medicines" },
      {
        "name": "Nail clipper",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 4, "count": 1 }
        ],
      },
      {
        "name": "Comb",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 1, "count": 1 }
        ],
      },
      {
        "name": "Brush",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Razor",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 1, "count": 1 }
        ],
      },
      {
        "name": "Shaving foam",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 1, "count": 1 }
        ],
        "gender": {
          "M": 0.0,
          "F": -1.0
        }
      },
      {
        "name": "Aftershave",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 1, "count": 1 }
        ],
        "gender": {
          "M": 0.0,
          "F": -1.0
        }
      },
      {
        "name": "Mirror",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Hair bands and Hairpins",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Makeup",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Shaving kit",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 4, "count": 1 }
        ],
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Tampons",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      }
    ]
  },
  {
    "name": "Tech",
    "items": [
      { "name": "Laptop and charger" },
      { "name": "Tablet and charger" },
      { "name": "Ebook reader" },
      { "name": "USB drive" },
      { "name": "Headset" },
      { "name": "Power Pack" }
    ],
    "travel_tags": ["tech"]
  },
  {
    "name": "Abroad",
    "items": [
      { "name": "Passport" },
      { "name": "Medical insurance" },
      { "name": "Medical certificates" },
      { "name": "Vaccinations certificates" },
      { "name": "Transparent envelopes" },
      { "name": "Dictionary" },
      { "name": "Mobile data plan" },
      { "name": "Power socket adapter" },
      { "name": "Foreign currency cash" }
    ],
    "travel_tags": ["abroad"]
  },
  {
    "name": "Swim",
    "items": [
      {
        "name": "Swimsuit",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 4 }
        ],
      },
      {
        "name": "Beach clothes",
        "waypoints": [
          { "day": 1, "count": 1 }
        ],
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "Beach towel",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 2 }
        ],
      },
      { "name": "Books and Magazines" },
      { "name": "Playing cards" },
      { "name": "Beach Slippers" },
      { "name": "After sun lotion" },
      { "name": "Beach bag" }
    ],
    "travel_tags": ["swim"]
  },
  {
    "name": "Hiking",
    "items": [
      {
        "name": "Thermic clothes",
        "weatherCoefficient": {
          "hot": -1.0,
        },
      },
      { "name": "Hiking socks" },
      { "name": "K-WAY" },
      { "name": "Walking sticks" },
      { "name": "Hiking boots" },
      { "name": "Flask" },
      { "name": "Mountain Backpack" },
      { "name": "Swiss-army knife" },
      { "name": "Fanny pack" }
    ],
    "travel_tags": ["hiking"]
  },
  {
    "name": "Camping",
    "items": [
      { "name": "Sleeping bag" },
      { "name": "Sheet bag" },
      { "name": "Tent" },
      { "name": "Torch" },
      { "name": "Lantern" },
      { "name": "Portable kitchen" },
      { "name": "Lunch and food" },
      { "name": "Thermal bag" },
      { "name": "Hiking Flask" },
      { "name": "Toilet paper" }
    ],
    "travel_tags": ["camping"]
  },
  {
    "name": "Sport",
    "items": [
      { "name": "Sport shoes" },
      {
        "name": "Thermic clothes",
        "weatherCoefficient": {
          "hot": -1.0,
        },
      },
      { "name": "Sport suit" },
      { "name": "Sport jacket" },
      { "name": "Towel" },
      { "name": "Sport Flask" }
    ],
    "travel_tags": ["sport"]
  },
  {
    "name": "Snow Sport",
    "items": [
      { "name": "Snow canes" },
      { "name": "Skis" },
      { "name": "Snowboard" },
      { "name": "Ski Shoes" },
      { "name": "Helmet" },
      { "name": "Ski mask" },
      { "name": "Ski suit" },
      { "name": "Ski gloves" },
      { "name": "Ski socks" },
      { "name": "After-ski shoes" },
      { "name": "Snow Shoes" },
      { "name": "Hiking backpack" }
    ],
    "travel_tags": ["snow"]
  }
]
