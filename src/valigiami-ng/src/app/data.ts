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
    "name": "GUARDAROBA",
    "items": [
      {
        "name": "MUTANDE",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 15 }
        ],
      },
      {
        "name": "CALZE",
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
        "name": "PIGIAMA",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 },
          { "day": 12, "count": 2 },
          { "day": 16, "count": 3 }
        ],
      },
      {
        "name": "REGGISENO",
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
        "name": "MAGLIETTA",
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
        "name": "CAMICIA_O_VESTITO_ELEGANTE",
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
        "name": "FELPA_O_GOLF",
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
        "name": "GONNE_O_VESTITO",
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
        "name": "PANTALONI_CORTI",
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
        "name": "PANTALONI_LUNGHI",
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
        "name": "SCARPE_O_SANDALI",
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
        "name": "GIACCA",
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
    "name": "ACCESSORI",
    "items": [
      {
        "name": "CRAVATTA",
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
        "name": "CINTURA",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 20, "count": 3 }
        ],
      },
      { "name": "GIOIELLI" },
      { "name": "OCCHIALI_DA_SOLE" },
      { "name": "CAPPELLO" },
      {
        "name": "GUANTI",
        "weatherCoefficient": {
          "hot": -1.0,
        },
        "only_if": ["cold", "very_cold"],
      },
      {
        "name": "BORSA",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "BORSELLO_O_SACCA",
        "gender": {
          "M": 0.0,
          "F": -1.0
        }
      },
      {
        "name": "BORSA_24_ORE",
        "only_if": ["work"]
      }
    ],
  },
  {
    "name": "DA_NON_DIMENTICARE",
    "items": [
      { "name": "CELLULARE_E_CARICATORE" },
      { "name": "DOCUMENTI" },
      { "name": "SOLDI" },
      { "name": "CARTA_PENNA" },
      { "name": "KIT_MEDICO" },
      {
        "name": "LENZUOLA",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment"]
      },
      {
        "name": "OMBRELLO_O_IMPERMEABILE",
        "only_if": ["rain"]
      },
      {
        "name": "CREMA_SOLARE",
        "only_if": ["mountain", "sea"]
      },
      {
        "name": "ANTI_ZANZARE",
        "only_if": ["hot"],
      }
    ],
  },
  {
    "name": "BATHROOM",
    "items": [
      {
        "name": "ACCAPPATOIO",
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
        "name": "ASCIUGAMANO",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "PANTOFOLE",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "PHON",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "SAPONE",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "SHAMPOO",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
        "only_if": ["apartment", "camping"]
      },
      {
        "name": "PROFUMO",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "DEODORANTE",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "GEL_CAPELLI",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      { "name": "OCCHIALI" },
      { "name": "LENTI_A_CONTATTO" },
      {
        "name": "SPAZZOLINO_E_DENTIFRICIO",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      {
        "name": "FILO_INTERDENTALE",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 2, "count": 1 }
        ],
      },
      { "name": "CONTRACCETTIVI" },
      { "name": "FAZZOLETTI" },
      { "name": "FARMACI" },
      {
        "name": "TAGLIAUNGHIE",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 4, "count": 1 }
        ],
      },
      {
        "name": "PETTINE",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 1, "count": 1 }
        ],
      },
      {
        "name": "SPAZZOLA",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "RASOIO",
        "waypoints": [
          { "day": 1, "count": 0 },
          { "day": 1, "count": 1 }
        ],
      },
      {
        "name": "SCHIUMA_DA_BARBA",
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
        "name": "DOPO_BARBA",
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
        "name": "SPECCHIETTO",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "ELASTICI_E_MOLLETTE",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "TRUCCHI",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "KIT_EPILAZIONE",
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
        "name": "ASSORBENTI_E_TAMPONI",
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      }
    ]
  },
  {
    "name": "TECH",
    "items": [
      { "name": "PC_E_CARICATORE" },
      { "name": "TABLET_E_CARICATORE" },
      { "name": "EBOOK_E_EREADER" },
      { "name": "USB" },
      { "name": "MP3_CUFFIE_E_CARICATORE" },
      { "name": "CARICABATTERIE_PORTATILE" }
    ],
    "travel_tags": ["tech"]
  },
  {
    "name": "ESTERO",
    "items": [
      { "name": "PASSAPORTO" },
      { "name": "ASSICURAZIONE_MEDICA" },
      { "name": "CERTIFICATI_MEDICI" },
      { "name": "CERTIFICATI_VACCINAZIONI" },
      { "name": "BUSTA_TRASPARENTE" },
      { "name": "DIZIONARIO" },
      { "name": "ADATTATORE_PRESA" },
      { "name": "SOLDI_ESTERI" }
    ],
    "travel_tags": ["abroad"]
  },
  {
    "name": "SWIM",
    "items": [
      {
        "name": "COSTUME",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 4 }
        ],
      },
      {
        "name": "COPRI_COSTUME",
        "waypoints": [
          { "day": 1, "count": 1 }
        ],
        "gender": {
          "M": -1.0,
          "F": 0.0
        }
      },
      {
        "name": "TELO_DA_MARE",
        "waypoints": [
          { "day": 1, "count": 1 },
          { "day": 15, "count": 2 }
        ],
      },
      { "name": "LIBRI_E_RIVISTE" },
      { "name": "CARTE_DA_GIOCO" },
      { "name": "CIABATTE_DA_SPIAGGIA" },
      { "name": "DOPOSOLE" },
      { "name": "BORSA_DA_MARE" }
    ],
    "travel_tags": ["swim"]
  },
  {
    "name": "HIKING",
    "items": [
      {
        "name": "MAGLIA_TERMICA",
        "weatherCoefficient": {
          "hot": -1.0,
        },
      },
      { "name": "CALZETTONI_HIKING" },
      { "name": "K-WAY" },
      { "name": "BASTONI_O_RACCHETTE" },
      { "name": "SCARPONI_HIKING" },
      { "name": "BORRACCIA_HIKING" },
      { "name": "ZAINO_DA_MONTAGNA" },
      { "name": "COLTELLO_MULTIUSO" },
      { "name": "MARSUPIO" }
    ],
    "travel_tags": ["hiking"]
  },
  {
    "name": "CAMPING",
    "items": [
      { "name": "SACCO_A_PELO" },
      { "name": "SACCO_LENZUOLO" },
      { "name": "TENDA" },
      { "name": "TORCIA" },
      { "name": "LANTERNA" },
      { "name": "CUCINA_DA_CAMPO" },
      { "name": "PRANZO_AL_SACCO" },
      { "name": "BORSA_TERMICA" },
      { "name": "BORRACCIA_CAMPING" },
      { "name": "CARTA_IGIENICA" }
    ],
    "travel_tags": ["camping"]
  },
  {
    "name": "SPORT",
    "items": [
      { "name": "SCARPE_SPORT" },
      {
        "name": "MAGLIA_TERMICA",
        "weatherCoefficient": {
          "hot": -1.0,
        },
      },
      { "name": "COMPLETO_SPORTIVO" },
      { "name": "GIACCA_SPORT" },
      { "name": "SALVIETTA" },
      { "name": "MP3_CUFFIE_E_CARICATORE_SPORT" },
      { "name": "BORRACCIA_SPORT" }
    ],
    "travel_tags": ["sport"]
  },
  {
    "name": "SNOW_SPORT",
    "items": [
      { "name": "RACCHETTE" },
      { "name": "SCI" },
      { "name": "SNOWBOARD" },
      { "name": "SCARPONI_SCI" },
      { "name": "CASCO" },
      { "name": "MASCHERA" },
      { "name": "TUTA_SCI" },
      { "name": "GUANTI_SCI" },
      { "name": "CALZETTONI_SCI" },
      { "name": "ABBIGLIAMENTO_SCI" },
      { "name": "DOPOSCI" },
      { "name": "CIASPOLE" },
      { "name": "ZAINETTO_MONTAGNA" }
    ],
    "travel_tags": ["snow"]
  }
]
