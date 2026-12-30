export const BAG_CAPACITY = 250;
export const MAX_SHELF_BAGS = 6;

export const REGIONS = {
  'east-africa': {
    name: 'East Africa',
    description: 'Bright, floral, wine-like acidity & bergamot aromatics',
    countries: {
      ethiopia: {
        countryName: 'Ethiopia',
        bagColor: 'from-amber-400 via-amber-500 to-amber-600 border-amber-500',
        subregions: ['Yirgacheffe Gedeb', 'Guji Hambela', 'Sidama Bensa', 'Worka Sakaro'],
        elevations: ['1,950 MASL', '2,050 MASL', '2,150 MASL', '2,200 MASL'],
        processes: ['Washed Heirloom', 'Natural Heirloom', 'Anaerobic Natural'],
        notePool: ['Blueberry', 'Jasmine', 'Bergamot', 'Peach', 'Earl Grey', 'Lemon Blossom']
      },
      kenya: {
        countryName: 'Kenya',
        bagColor: 'from-red-600 via-red-700 to-stone-900 border-red-600',
        subregions: ['Nyeri Karatina', 'Kirinyaga Kamwangi', 'Murang’a', 'Embu'],
        elevations: ['1,800 MASL', '1,900 MASL', '1,980 MASL'],
        processes: ['Washed SL28 & SL34', 'Double-Washed Ruiru 11'],
        notePool: ['Blackcurrant', 'Pink Grapefruit', 'Cane Sugar', 'Hibiscus', 'Rhubarb']
      },
      rwanda: {
        countryName: 'Rwanda',
        bagColor: 'from-cyan-500 via-teal-600 to-emerald-700 border-cyan-500',
        subregions: ['Nyamasheke', 'Huye Mountain', 'Gakenke', 'Karongi'],
        elevations: ['1,750 MASL', '1,850 MASL', '1,950 MASL'],
        processes: ['Washed Red Bourbon', 'Honey Bourbon'],
        notePool: ['Red Apple', 'Apricot', 'Brown Sugar', 'Orange Blossom', 'Honey']
      }
    }
  },
  'latin-america': {
    name: 'Latin America',
    description: 'Balanced caramel sweetness, stone fruit, citrus & cocoa',
    countries: {
      colombia: {
        countryName: 'Colombia',
        bagColor: 'from-rose-500 via-rose-600 to-rose-700 border-rose-500',
        subregions: ['Huila San Agustín', 'Tolima Planadas', 'Nariño Buesaco', 'Quindío'],
        elevations: ['1,750 MASL', '1,850 MASL', '1,950 MASL'],
        processes: ['Honey Pink Bourbon', 'Washed Caturra', 'Thermal Shock Castillo'],
        notePool: ['Caramel', 'Red Apple', 'Milk Chocolate', 'Panelas', 'Cherry', 'Mandarin']
      },
      guatemala: {
        countryName: 'Guatemala',
        bagColor: 'from-sky-500 via-sky-600 to-sky-700 border-sky-500',
        subregions: ['Antigua Sacatepéquez', 'Huehuetenango', 'Acatenango', 'Cobán'],
        elevations: ['1,650 MASL', '1,750 MASL', '1,880 MASL'],
        processes: ['Washed Bourbon', 'Washed Pacamara'],
        notePool: ['Toffee', 'Orange Zest', 'Roasted Almond', 'Cocoa Nibs', 'Nougat']
      },
      'costa-rica': {
        countryName: 'Costa Rica',
        bagColor: 'from-indigo-500 via-indigo-600 to-indigo-800 border-indigo-500',
        subregions: ['Tarrazú Dota', 'West Valley Naranjo', 'Central Valley'],
        elevations: ['1,700 MASL', '1,850 MASL', '1,920 MASL'],
        processes: ['Black Honey Caturra', 'Red Honey Villa Sarchí', 'White Honey'],
        notePool: ['Wild Honey', 'Plum', 'Hazelnut', 'Golden Raisin', 'Cinnamon']
      },
      brazil: {
        countryName: 'Brazil',
        bagColor: 'from-yellow-500 via-amber-500 to-emerald-700 border-yellow-500',
        subregions: ['Cerrado Mineiro', 'Mogiana', 'Sul de Minas'],
        elevations: ['1,100 MASL', '1,200 MASL', '1,300 MASL'],
        processes: ['Natural Yellow Catuai', 'Pulped Natural Mundo Novo'],
        notePool: ['Roasted Peanut', 'Praline', 'Dark Chocolate', 'Hazelnut', 'Molasses']
      },
      panama: {
        countryName: 'Panama',
        bagColor: 'from-violet-500 via-purple-600 to-fuchsia-800 border-violet-500',
        subregions: ['Boquete Volcán Barú', 'Renacimiento', 'Santa Clara'],
        elevations: ['1,800 MASL', '1,950 MASL', '2,050 MASL'],
        processes: ['Washed Geisha', 'Natural Geisha', 'Washed Catuai'],
        notePool: ['Jasmine', 'Orange Blossom', 'White Peach', 'Bergamot', 'Honeysuckle']
      }
    }
  },
  'asia-pacific': {
    name: 'Asia-Pacific',
    description: 'Full-bodied, earthy depth, dark cocoa, cedar & warm spice',
    countries: {
      sumatra: {
        countryName: 'Indonesia (Sumatra)',
        bagColor: 'from-emerald-600 via-emerald-700 to-emerald-800 border-emerald-600',
        subregions: ['Mandheling Aceh Gayo', 'Lintong Nihuta', 'Kerinci'],
        elevations: ['1,450 MASL', '1,550 MASL', '1,650 MASL'],
        processes: ['Wet-Hulled Timtim', 'Honey Ateng'],
        notePool: ['Dark Cocoa', 'Cedar', 'Molasses', 'Clove', 'Black Licorice']
      },
      'papua-new-guinea': {
        countryName: 'Papua New Guinea',
        bagColor: 'from-orange-500 via-amber-700 to-stone-900 border-orange-600',
        subregions: ['Wahgi Valley', 'Goroka Eastern Highlands', 'Aseki'],
        elevations: ['1,600 MASL', '1,750 MASL', '1,850 MASL'],
        processes: ['Washed Arusha & Bourbon', 'Natural Typica'],
        notePool: ['Spiced Fig', 'Brown Butter', 'Papaya', 'Raw Cacao', 'Toasted Walnut']
      }
    }
  }
};

const LOT_PREFIXES = ['Lot #04', 'Lot #11', 'Lot #19', 'Micro-Lot', 'Reserve', 'Single Estate'];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function pickThreeNotes(pool) {
  const copy = [...pool];
  const chosen = [];
  while (chosen.length < 3 && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    chosen.push(copy.splice(idx, 1)[0]);
  }
  return chosen;
}

export function generateRegionalBag(regionKey, countryKey) {
  const region = REGIONS[regionKey];
  const country = region?.countries[countryKey];
  if (!region || !country) {
    throw new Error(`Unknown region/country: ${regionKey}/${countryKey}`);
  }

  const subregion = pickRandom(country.subregions);
  const lot = pickRandom(LOT_PREFIXES);

  return {
    id: `${countryKey}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    regionKey,
    regionName: region.name,
    countryKey,
    countryName: country.countryName,
    name: `${subregion}`,
    lotTag: lot,
    elevation: pickRandom(country.elevations),
    process: pickRandom(country.processes),
    bagColor: country.bagColor,
    notes: pickThreeNotes(country.notePool),
    gramsLeft: BAG_CAPACITY,
    brewsCount: 0,
    yieldHistory: []
  };
}

export function createInitialPantry() {
  return [
    {
      id: 'starter-ethiopia',
      regionKey: 'east-africa',
      regionName: 'East Africa',
      countryKey: 'ethiopia',
      countryName: 'Ethiopia',
      name: 'Ethiopia Yirgacheffe',
      lotTag: 'Lot #01',
      elevation: '2,050 MASL',
      process: 'Washed Heirloom',
      bagColor: REGIONS['east-africa'].countries.ethiopia.bagColor,
      notes: ['Blueberry', 'Jasmine', 'Bergamot'],
      gramsLeft: BAG_CAPACITY,
      brewsCount: 0,
      yieldHistory: []
    },
    {
      id: 'starter-colombia',
      regionKey: 'latin-america',
      regionName: 'Latin America',
      countryKey: 'colombia',
      countryName: 'Colombia',
      name: 'Colombia Huila',
      lotTag: 'Lot #02',
      elevation: '1,800 MASL',
      process: 'Honey Pink Bourbon',
      bagColor: REGIONS['latin-america'].countries.colombia.bagColor,
      notes: ['Caramel', 'Red Apple', 'Milk Chocolate'],
      gramsLeft: BAG_CAPACITY,
      brewsCount: 0,
      yieldHistory: []
    },
    {
      id: 'starter-sumatra',
      regionKey: 'asia-pacific',
      regionName: 'Asia-Pacific',
      countryKey: 'sumatra',
      countryName: 'Indonesia (Sumatra)',
      name: 'Sumatra Mandheling',
      lotTag: 'Lot #03',
      elevation: '1,550 MASL',
      process: 'Wet-Hulled Timtim',
      bagColor: REGIONS['asia-pacific'].countries.sumatra.bagColor,
      notes: ['Dark Cocoa', 'Cedar', 'Molasses'],
      gramsLeft: BAG_CAPACITY,
      brewsCount: 0,
      yieldHistory: []
    }
  ];
}
