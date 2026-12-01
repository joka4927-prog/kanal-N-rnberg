import type { CityMediaSeed } from './cityMediaTypes'

/**
 * Town photos (Wikimedia Commons, licence and author read from the Commons API)
 * and population figures (German Wikipedia infobox, which cites the Bayerisches
 * Landesamt für Statistik, "Einwohnerzahlen – Stand: 31. Dezember 2025").
 */

const POPULATION_NOTE = ' (Bayerisches Landesamt für Statistik laut Wikipedia – prüfen)'

export const cityMediaA: Record<string, CityMediaSeed> = {
  fuerth: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:F%C3%BCrth_-_F%C3%BCrther_Rathaus_(29575390477).jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/24/F%C3%BCrth_-_F%C3%BCrther_Rathaus_%2829575390477%29.jpg',
      author: 'Fred Romero',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
      alt: 'Das Fürther Rathaus mit seinem hohen Turm in der Altstadt',
    },
    population: {
      count: 131344,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/F%C3%BCrth${POPULATION_NOTE}`,
    },
  },
  erlangen: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Erlangen_Schlossgarten_Luftbild-20230422-RM-165329.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Erlangen_Schlossgarten_Luftbild-20230422-RM-165329.jpg',
      author: 'Reinhold Möller',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Luftaufnahme des Erlanger Schlosses mit dem Schlossgarten',
    },
    population: {
      count: 116450,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Erlangen${POPULATION_NOTE}`,
    },
  },
  schwabach: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Schwabach_Altstadt_Mai_2021_3.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3c/Schwabach_Altstadt_Mai_2021_3.jpg',
      author: 'Kasa Fue',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Blick über die Altstadt von Schwabach mit Königsplatz, historischem Rathaus und der Stadtkirche St. Johannes und Martin',
    },
    population: {
      count: 40702,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Schwabach${POPULATION_NOTE}`,
    },
  },
  zirndorf: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Altes_Schl%C3%B6%C3%9Fchen_in_Zirndorf.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/41/Altes_Schl%C3%B6%C3%9Fchen_in_Zirndorf.jpg',
      author: 'Pixel-G',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Das Alte Schlößchen in Zirndorf, ein Fachwerkbau aus dem 17. Jahrhundert',
    },
    population: {
      count: 26229,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Zirndorf${POPULATION_NOTE}`,
    },
  },
  oberasbach: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Evang.-Luth._Pfarrkirche_St._Lorenz_Oberasbach_2015-04-29_17.48.32.jpg',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/c/cf/Evang.-Luth._Pfarrkirche_St._Lorenz_Oberasbach_2015-04-29_17.48.32.jpg',
      author: 'RicardoKnows',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Die evangelisch-lutherische Pfarrkirche St. Lorenz in Oberasbach',
    },
    population: {
      count: 17678,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Oberasbach${POPULATION_NOTE}`,
    },
  },
  stein: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Stein_Schlo%C3%9F.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/49/Stein_Schlo%C3%9F.jpg',
      author: 'Rolf Krahl',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
      alt: 'Das Faber-Castell’sche Schloss in Stein bei Nürnberg',
    },
    population: {
      count: 14997,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Stein_(Mittelfranken)${POPULATION_NOTE}`,
    },
  },
  ansbach: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Martin-Luther-Platz_in_Ansbach_03.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Martin-Luther-Platz_in_Ansbach_03.jpg',
      author: 'Krzysztof Golik',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Der Martin-Luther-Platz in der Altstadt von Ansbach',
    },
    population: {
      count: 40554,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Ansbach${POPULATION_NOTE}`,
    },
  },
  'neustadt-an-der-aisch': {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Neustadt_an_der_Aisch,_das_Rathaus_DmD-5-75-153-55_foto10_2016-08-05_19.52.jpg',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/3/3b/Neustadt_an_der_Aisch%2C_das_Rathaus_DmD-5-75-153-55_foto10_2016-08-05_19.52.jpg',
      author: 'Michielverbeek',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Das historische Rathaus von Neustadt an der Aisch',
    },
    population: {
      count: 13293,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Neustadt_an_der_Aisch${POPULATION_NOTE}`,
    },
  },
  herzogenaurach: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Marktplatz_1_Herzogenaurach_20180219_001.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/69/Marktplatz_1_Herzogenaurach_20180219_001.jpg',
      author: 'Tilman2007',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Das Alte Rathaus am Marktplatz von Herzogenaurach',
    },
    population: {
      count: 24312,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Herzogenaurach${POPULATION_NOTE}`,
    },
  },
  eckental: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Marktplatz,_Kirche_und_Alte_Kanzlei_Eckental_20190705_001.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Marktplatz%2C_Kirche_und_Alte_Kanzlei_Eckental_20190705_001.jpg',
      author: 'Tilman2007',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Marktplatz im Eckentaler Ortsteil Eschenau mit der Kirche St. Bartholomäus und der Alten Kanzlei',
    },
    population: {
      count: 14408,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Eckental${POPULATION_NOTE}`,
    },
  },
  forchheim: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Platz_vor_dem_Rathaus_Forchheim_20190705_001.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/13/Platz_vor_dem_Rathaus_Forchheim_20190705_001.jpg',
      author: 'Tilman2007',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Der Platz vor dem Fachwerk-Rathaus in der Altstadt von Forchheim',
    },
    population: {
      count: 33359,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Forchheim${POPULATION_NOTE}`,
    },
  },
  'hoechstadt-an-der-aisch': {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Schloss_und_Stadtm%C3%BChle_H%C3%B6chstadt_5010714.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d5/Schloss_und_Stadtm%C3%BChle_H%C3%B6chstadt_5010714.jpg',
      author: 'Reinhold Möller',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Schloss und Stadtmühle von Höchstadt an der Aisch',
    },
    population: {
      count: 13827,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/H%C3%B6chstadt_an_der_Aisch${POPULATION_NOTE}`,
    },
  },
}
