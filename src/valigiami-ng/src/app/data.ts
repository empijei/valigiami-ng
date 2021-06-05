export function compute(
  temperature:string,
  rain:boolean,
  clothes:string,
  days:number,
){
const ret :Item[]=[];
for (const c of DATA){
  for (const i of c.items){
    i.name = i.name.toLowerCase().replaceAll("_", " ");
    ret.push(i);
  }
}
return ret;
}

interface WeatherCoefficient{
  very_cold: number;
  cold: number;
  hot:number;
  rain: number;
}

interface TravelTypes{
  hotel?:number;
  sea?:number;
  camping?:number;
  work?:number;
  city?:number;
  mountain?:number;
}

interface Waypoint{
  day: number;
  count: number;
}

interface Gender{
  M?: number;
  F?: number;
}

interface Item {
  name: string;
  waypoints: Waypoint[];
  experience: number;
  influenced: number;

  gender?: Gender;
  if?:string[];
  only_if?:string[];
  weatherCoefficient?: WeatherCoefficient;
  travel_types?: TravelTypes;

  quantity?:number;
}

interface Cluster{
  name :string;
  items: Item[];
  travel_tags: string[];
}

const DATA : Cluster[] = [
  {
    "name":"GUARDAROBA",
    "items":[
      {
        "name":"MUTANDE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 15, "count" :15}
        ],
        "influenced":0
      },
      {
        "name":"CALZE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 15, "count" :15}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": -0.4,
          "cold": 0.0,
          "very_cold": 0.2,
          "rain":0.0
        },
        "travel_types":{},
        "gender":{
          "M":0.0,
          "F":0.0
        }
      },
      {
        "name": "PIGIAMA",
        "experience": 0.0,
        "waypoints": [
          {"day": 1, "count": 0},
          {"day": 2, "count": 1},
          {"day": 12, "count": 2},
          {"day": 16,"count": 3}
        ],
        "influenced": 0
      },
      {
        "name":"REGGISENO",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 18, "count" :4}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.1,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
          "sea": -0.3,
          "camping": 0.2
        },
        "gender":{
          "M":-1.0,
          "F":0.0
        }
      },
      {
        "name":"MAGLIETTA",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 15, "count" :6},
          { "day" : 20, "count" :10}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.2,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.1
        },
        "travel_types": {
          "sea": -0.3,
          "camping": 0.2,
          "work": -0.5
        },
        "gender":{
          "M":0.0,
          "F":0.0
        }
      },
      {
        "name":"CAMICIA_O_VESTITO_ELEGANTE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0},
          { "day" : 2, "count" : 1},
          { "day" : 15, "count" :4}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain": 0.0
        },
        "travel_types": {
          "mountain": -0.3,
          "camping": -1,
          "city": 0.2,
          "work": 1
        },
        "gender":{
          "M":0.0,
          "F":0.0
        },
        "if":["work"]
      },
      {
        "name":"FELPA_O_GOLF",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 20, "count" :3}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": -0.3,
          "cold": 0.2,
          "very_cold": 0.3,
          "rain":0.0
        },
        "travel_types": {
          "city":0.2
        },
        "gender":{
          "M":0.0,
          "F":0.0
        }
      },
      {
        "name":"GONNE_O_VESTITO",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 20, "count" :3}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.3,
          "cold": -0.5,
          "very_cold": -1.0,
          "rain":-0.5
        },
        "travel_types": {
        },
        "gender":{
          "M":-1.0,
          "F":0.0
        }
      },
      {
        "name":"PANTALONI_CORTI",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 18, "count" :3}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.3,
          "cold": -1.0,
          "very_cold": -1.0,
          "rain":-0.2
        },
        "travel_types": {
          "work":-0.6
        },
        "gender":{
          "M":0.0,
          "F":-0.6
        }
      },
      {
        "name":"PANTALONI_LUNGHI",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 5, "count" :2},
          { "day" : 15, "count" :4}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": -0.5,
          "cold": 0.0,
          "very_cold": 0.1,
          "rain":0.2
        },
        "travel_types": {
          "sea":-0.3
        },
        "gender":{
          "M":0.0,
          "F":-0.5
        }
      },
      {
        "name":"SCARPE_O_SANDALI",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 20, "count" :3}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.2
        },
        "travel_types": {
          "city":0.3
        },
        "gender":{
          "M":0.0,
          "F":0.3
        }
      },
      {
        "name":"GIACCA",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 20, "count" :2}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
          "city":0.0,
          "mountain":0.3,
          "sea":-0.3
        },
        "gender":{
          "M":0.0,
          "F":0.0
        }
      }
    ],
    "travel_tags":[]
  },
  {
    "name":"ACCESSORI",
    "items":[
      {
        "name":"CRAVATTA",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 12, "count" :2}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
          "work":1.0
        },
        "gender":{
          "M":0.0,
          "F":-1.0
        }
      },
      {
        "name":"CINTURA",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1},
          { "day" : 20, "count" :3}
        ],
        "influenced":0
      },
      {
        "name": "GIOIELLI",
        "experience": 0.0,
        "waypoints": [
          { "day": 1,"count": 1}
        ],
        "influenced": 0
      },
      {
        "name":"OCCHIALI_DA_SOLE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
        },
        "gender":{
          "M":0.0,
          "F":0.0
        },
        "if":["hot","mountain","sea"]
      },
      {
        "name":"BERRETTO",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
        },
        "gender":{
          "M":0.0,
          "F":0.0
        },
        "if":["cold","very_cold"]
      },
      {
        "name":"GUANTI",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
        },
        "gender":{
          "M":0.0,
          "F":0.0
        },
        "if":["cold","very_cold"]
      },
      {
        "name":"BORSA",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
        },
        "gender":{
          "M":-1.0,
          "F":0.0
        }
      },
      {
        "name":"BORSELLO",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
        },
        "gender":{
          "M":0.0,
          "F":-1.0
        }
      },
      {
        "name":"BORSA_24_ORE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 0}
        ],
        "influenced":1,
        "weatherCoefficient": {
          "hot": 0.0,
          "cold": 0.0,
          "very_cold": 0.0,
          "rain":0.0
        },
        "travel_types": {
          "work": 0.0
        },
        "gender":{
          "M":0.0,
          "F":0.0
        },
        "if":["work"]
      }
    ],
    "travel_tags":[]
  },
  {
    "name":"DA_NON_DIMENTICARE",
    "items":[
      {
        "name":"CELLULARE_E_CARICATORE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1}
        ],
        "influenced":0
      },
      {
        "name":"DOCUMENTI",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1}
        ],
        "influenced":0
        },
        {
          "name":"SOLDI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"CARTA_PENNA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"KIT_MEDICO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"LENZUOLA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain":0.0
          },
          "travel_types": {
            "hotel":-1.0,
            "camping":-1.0
          },
          "gender":{
            "M":0.0,
            "F":0.0
          }
        },
        {
          "name": "OMBRELLO_O_IMPERMEABILE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1,"count": 0 }
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": 0.0,
            "F": 0.0
          },
          "if":["rain"]
        },
        {
          "name":"CREMA_SOLARE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0}
          ],
          "influenced":1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain":0.0
          },
          "travel_types": {
          },
          "gender":{
            "M":0.0,
            "F":0.0
          },
          "if":["hot","mountain","sea"]
        },
        {
          "name":"ANTI_ZANZARE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0}
          ],
          "influenced":1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain":0.0
          },
          "travel_types": {
          },
          "gender":{
            "M":0.0,
            "F":0.0
          },
          "if":["hot","sea"],
          "only_if":["hot"]
        }
      ],
      "travel_tags":[]
    },
    {
      "name":"BATHROOM",
      "items":[
        {
          "name":"ACCAPPATOIO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain":0.0
          },
          "travel_types": {
          },
          "gender":{
            "M":0.0,
            "F":0.0
          },
          "if":["apartment","camping"]
        },
        {
          "name":"ASCIUGAMANO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain":0.0
          },
          "travel_types": {
            "hotel": -1.0
          },
          "gender":{
            "M":0.0,
            "F":0.0
          },
          "if":["apartment","camping"]
        },
        {
          "name":"PANTOFOLE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name": "PHON",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 0 },
            { "day": 2, "count": 1 }
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
            "hotel": -1.0
          },
          "gender": {
            "M": 0.0,
            "F": 0.0
          },
          "if":["apartment","camping"]
        },
        {
          "name": "SAPONE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 0 },
            { "day": 2, "count": 1 }
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
            "hotel": -1.0
          },
          "gender": {
            "M": 0.0,
            "F": 0.0
          },
          "if":["apartment","camping"]
        },
        {
          "name": "SHAMPOO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 0 },
            { "day": 2, "count": 1 }
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
            "hotel": -1.0
          },
          "gender": {
            "M": 0.0,
            "F": 0.0
          },
          "if":["apartment","camping"]
        },
        {
          "name":"PROFUMO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"DEODORANTE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"GEL_CAPELLI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"OCCHIALI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"LENTI_A_CONTATTO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"SPAZZOLINO_E_DENTIFRICIO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"FILO_INTERDENTALE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 2, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"CONTRACCETTIVI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"FAZZOLETTI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"FARMACI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"TAGLIAUNGHIE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 4, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"PETTINE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"SPAZZOLA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        },
        {
          "name":"RASOIO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 1, "count" : 1}
          ],
          "influenced": 0
        },
        {
          "name":"SCHIUMA_DA_BARBA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": 0.0,
            "F": -1.0
          }
        },
        {
          "name":"DOPO_BARBA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": 0.0,
            "F": -1.0
          }
        },
        {
          "name":"SPECCHIETTO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        },
        {
          "name":"ELASTICI_E_MOLLETTE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        },
        {
          "name":"TRUCCHI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        },
        {
          "name":"KIT_EPILAZIONE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 0},
            { "day" : 4, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        },
        {
          "name":"ASSORBENTI_E_TAMPONI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        }
      ],
      "travel_tags":[]
    },
    {
      "name":"TECH",
      "items":[
        {
          "name":"PC_E_CARICATORE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        }
      ,{
    "name":"TABLET_E_CARICATORE",
    "experience":0.0,
    "waypoints":[
      { "day" : 1, "count" : 1}
    ],
    "influenced":0
      },
      {
        "name":"EBOOK_E_EREADER",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1}
        ],
        "influenced":0
      },
      {
        "name":"USB",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1}
        ],
        "influenced":0
      },
      {
        "name":"MP3_CUFFIE_E_CARICATORE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1}
        ],
        "influenced":0
      },
      {
        "name":"CARICABATTERIE_PORTATILE",
        "experience":0.0,
        "waypoints":[
          { "day" : 1, "count" : 1}
        ],
        "influenced":0
      }
      ],
      "travel_tags":["tech"]
    },
    {
      "name":"ESTERO",
      "items":[
        {
          "name":"PASSAPORTO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"ASSICURAZIONE_MEDICA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"CERTIFICATI_MEDICI",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"BUSTA_TRASPARENTE",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"DIZIONARIO",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        },
        {
          "name":"ADATTATORE_PRESA",
          "experience":0.0,
          "waypoints":[
            { "day" : 1, "count" : 1}
          ],
          "influenced":0
        }
      ],
      "travel_tags":["abroad"]
    },
    {
      "name": "SWIM",
      "items": [
        {
          "name": "COSTUME",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 },
            { "day": 15, "count": 4 }
          ],
          "influenced": 0
        },
        {
          "name": "COPRI_COSTUME",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": 0.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": -1.0,
            "F": 0.0
          }
        },
        {
          "name": "TELO_DA_MARE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 },
            { "day": 15, "count": 2 }
          ],
          "influenced": 0
        },
        {
          "name": "LIBRI_E_RIVISTE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CARTE_DA_GIOCO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CIABATTE_DA_SPIAGGIA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "DOPOSOLE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "BORSA_DA_MARE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        }
      ],
      "travel_tags":["swim"]
    },
    {
      "name": "HIKING",
      "items": [
        {
          "name": "MAGLIE_TERMICHE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CALZETTONI_HIKING",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "K-WAY",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "BASTONI_O_RACCHETTE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "SCARPONI_HIKING",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "BORRACCIA_HIKING",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "ZAINO_DA_MONTAGNA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },   {
          "name": "COLTELLO_MULTIUSO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "MARSUPIO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        }
      ],
      "travel_tags":["hiking"]
    },
    {
      "name": "CAMPING",
      "items": [
        {
          "name": "SACCO_A_PELO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },    {
          "name": "TENDA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "TORCIA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "LANTERNA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CUCINA_DA_CAMPO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "PRANZO_AL_SACCO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "BORSA_TERMICA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "BORRACCIA_CAMPING",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CARTA_IGIENICA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        }
      ],
      "travel_tags":["camping"]
    },
    {
      "name": "SPORT",
      "items": [
        {
          "name": "SCARPE_SPORT",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "MAGLIA_TERMICA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 1,
          "weatherCoefficient": {
            "hot": -1.0,
            "cold": 0.0,
            "very_cold": 0.0,
            "rain": 0.0
          },
          "travel_types": {
          },
          "gender": {
            "M": 0.0,
            "F": 0.0
          }
        },
        {
          "name": "COMPLETO_SPORTIVO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "GIACCA_SPORT",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "SALVIETTA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "MP3_CUFFIE_E_CARICATORE_SPORT",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "BORRACCIA_SPORT",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        }
      ],
      "travel_tags":["sport"]
    },
    {
      "name": "SNOW_SPORT",
      "items": [
        {
          "name": "RACCHETTE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "SCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "SNOWBOARD",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "SCARPONI_SCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CASCO",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },

        {
          "name": "MASCHERA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "TUTA_SCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "GUANTI_SCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CALZETTONI_SCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "ABBIGLIAMENTO_SCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "DOPOSCI",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "CIASPOLE",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        },
        {
          "name": "ZAINETTO_MONTAGNA",
          "experience": 0.0,
          "waypoints": [
            { "day": 1, "count": 1 }
          ],
          "influenced": 0
        }
      ],
      "travel_tags":["snow"]
    }
  ]
