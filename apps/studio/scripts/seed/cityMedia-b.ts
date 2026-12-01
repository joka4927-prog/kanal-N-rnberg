import type { CityMediaSeed } from './cityMediaTypes'

/**
 * Town photos (Wikimedia Commons, licence and author read from the Commons API)
 * and population figures (German Wikipedia infobox, which cites the Bayerisches
 * Landesamt für Statistik, "Einwohnerzahlen – Stand: 31. Dezember 2025").
 */

const POPULATION_NOTE = ' (Bayerisches Landesamt für Statistik laut Wikipedia – prüfen)'

export const cityMediaB: Record<string, CityMediaSeed> = {
  bamberg: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Bamberg_Altes_Rathaus_17RM1565-PSD.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Bamberg_Altes_Rathaus_17RM1565-PSD.jpg',
      author: 'Ermell',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Altes Rathaus von Bamberg in der Regnitz, Ansicht von Süden',
    },
    population: {
      count: 77218,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Bamberg${POPULATION_NOTE}`,
    },
  },
  'lauf-an-der-pegnitz': {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Lauf_an_der_Pegnitz_-_Marktplatz_mit_Altem_Rathaus_und_Brunnen.JPG',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/71/Lauf_an_der_Pegnitz_-_Marktplatz_mit_Altem_Rathaus_und_Brunnen.JPG',
      author: 'Franzfoto',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Marktplatz von Lauf an der Pegnitz mit Altem Rathaus und Brunnen',
    },
    population: {
      count: 25754,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Lauf_an_der_Pegnitz${POPULATION_NOTE}`,
    },
  },
  'roethenbach-an-der-pegnitz': {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:R%C3%B6thenbach6.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/ef/R%C3%B6thenbach6.jpg',
      author: 'Brunozerus',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Heilig-Kreuz-Kirche in Röthenbach an der Pegnitz',
    },
    population: {
      count: 12512,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/R%C3%B6thenbach_an_der_Pegnitz${POPULATION_NOTE}`,
    },
  },
  'altdorf-bei-nuernberg': {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Oberer_Markt_2_Altdorf_bei_N%C3%BCrnberg_20180228_002.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Oberer_Markt_2_Altdorf_bei_N%C3%BCrnberg_20180228_002.jpg',
      author: 'Tilman2007',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Rathaus am Oberen Markt in Altdorf bei Nürnberg',
    },
    population: {
      count: 15527,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Altdorf_bei_N%C3%BCrnberg${POPULATION_NOTE}`,
    },
  },
  feucht: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Tucherschloss_in_der_Hauptstra%C3%9Fe_Feucht_3.JPG',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/1/10/Tucherschloss_in_der_Hauptstra%C3%9Fe_Feucht_3.JPG',
      author: 'Aarp65',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Tucherschloss in der Hauptstraße von Feucht',
    },
    population: {
      count: 13604,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Feucht_(Mittelfranken)${POPULATION_NOTE}`,
    },
  },
  hersbruck: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Hersbruck_%C3%9Cberblick.JPG',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Hersbruck_%C3%9Cberblick.JPG',
      author: 'Benreis (Wikivoyage shared)',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Blick vom Michelsberg auf die Altstadt von Hersbruck',
    },
    population: {
      count: 12261,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Hersbruck${POPULATION_NOTE}`,
    },
  },
  amberg: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Amberg_Stadtbrille.JPG',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/7/70/Amberg_Stadtbrille.JPG',
      author: 'RobRoskopp',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Die Stadtbrille in Amberg zwischen ehemaligem kurfürstlichem Schloss und Zeughaus',
    },
    population: {
      count: 42631,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Amberg${POPULATION_NOTE}`,
    },
  },
  roth: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Schloss_Ratibor_Roth_01.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Schloss_Ratibor_Roth_01.jpg',
      author: 'Aarp65',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Jagdschloss Ratibor in Roth',
    },
    population: {
      count: 25473,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Roth${POPULATION_NOTE}`,
    },
  },
  wendelstein: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:WendelsteinZentrum.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/49/WendelsteinZentrum.jpg',
      author: 'Kassandro',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Wendenbrunnen im Ortszentrum von Wendelstein',
    },
    population: {
      count: 16410,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Wendelstein_(Mittelfranken)${POPULATION_NOTE}`,
    },
  },
  burgthann: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Burg_Burgthann_010.JPG',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Burg_Burgthann_010.JPG',
      author: 'DALIBRI',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Die Burg Thann in Burgthann',
    },
    population: {
      count: 11558,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Burgthann${POPULATION_NOTE}`,
    },
  },
  'neumarkt-in-der-oberpfalz': {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Rathaus_Neumarkt_Opf_021.jpg',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Rathaus_Neumarkt_Opf_021.jpg',
      author: 'DALIBRI',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
      alt: 'Rathaus von Neumarkt in der Oberpfalz',
    },
    population: {
      count: 41258,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Neumarkt_in_der_Oberpfalz${POPULATION_NOTE}`,
    },
  },
  hilpoltstein: {
    photo: {
      file: 'https://commons.wikimedia.org/wiki/File:Hilpoltstein_-_Rathaus_1417.JPG',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2d/Hilpoltstein_-_Rathaus_1417.JPG',
      author: 'Franzfoto',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
      alt: 'Rathaus von Hilpoltstein',
    },
    population: {
      count: 13707,
      asOf: '2025-12-31',
      source: `https://de.wikipedia.org/wiki/Hilpoltstein${POPULATION_NOTE}`,
    },
  },
}
