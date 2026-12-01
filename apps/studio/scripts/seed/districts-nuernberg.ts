import type { DistrictSeed } from './districtTypes'

/** The 10 statistical Stadtteile of Nürnberg with their 87 statistical districts (names are not council-fixed). */
export const districtsNuernberg: Record<string, DistrictSeed> = {
  nuernberg: {
    label: 'Stadtteile',
    statistical: true,
    source:
      'https://de.wikipedia.org/wiki/Statistische_Gliederung_von_N%C3%BCrnberg (Wikipedia – prüfen; Bezirksnamen laut Quelle nicht vom Stadtrat festgelegt)',
    groups: [
      {
        name: 'Altstadt und engere Innenstadt',
        districts: [
          'Altstadt, St. Lorenz',
          'Marienvorstadt',
          'Tafelhof',
          'Gostenhof',
          'Himpfelshof',
          'Altstadt, St. Sebald',
          'St. Johannis',
          'Pirckheimerstraße',
          'Wöhrd',
        ],
      },
      {
        name: 'Weiterer Innenstadtgürtel Süd',
        districts: [
          'Ludwigsfeld',
          'Glockenhof',
          'Guntherstraße',
          'Galgenhof',
          'Hummelstein',
          'Gugelstraße',
          'Steinbühl',
          'Gibitzenhof',
          'Sandreuth',
          'Schweinau',
        ],
      },
      {
        name: 'Weiterer Innenstadtgürtel West/Nord/Ost',
        districts: [
          'St. Leonhard',
          'Sündersbühl',
          'Bärenschanze',
          'Sandberg',
          'Bielingplatz',
          'Uhlandstraße',
          'Maxfeld',
          'Veilhof',
          'Tullnau',
          'Gleißhammer',
        ],
      },
      {
        name: 'Südöstliche Außenstadt',
        districts: [
          'Dutzendteich',
          'Rangierbahnhof-Siedlung',
          'Langwasser Nordwest',
          'Langwasser Nordost',
          'Beuthener Straße',
          'Altenfurt Nord',
          'Langwasser Südost',
          'Langwasser Südwest',
          'Altenfurt, Moorenbrunn',
          'Gewerbepark Nürnberg-Feucht',
        ],
      },
      {
        name: 'Südliche Außenstadt',
        districts: [
          'Hasenbuck',
          'Rangierbahnhof',
          'Katzwanger Straße',
          'Dianastraße',
          'Trierer Straße',
          'Gartenstadt',
          'Werderau',
          'Maiach',
          'Katzwang, Reichelsdorf Ost, Reichelsdorfer Keller',
          'Kornburg, Worzeldorf',
        ],
      },
      {
        name: 'Südwestliche Außenstadt',
        districts: ['Hohe Marter', 'Röthenbach West', 'Röthenbach Ost', 'Eibach', 'Reichelsdorf', 'Krottenbach, Mühlhof'],
      },
      {
        name: 'Westliche Außenstadt',
        districts: ['Großreuth bei Schweinau', 'Gebersdorf', 'Gaismannshof', 'Höfen', 'Eberhardshof', 'Muggenhof'],
      },
      {
        name: 'Nordwestliche Außenstadt',
        districts: [
          'Westfriedhof',
          'Schniegling',
          'Wetzendorf',
          'Buch',
          'Thon',
          'Almoshof',
          'Kraftshof',
          'Neunhof',
          'Boxdorf',
          'Großgründlach',
        ],
      },
      {
        name: 'Nordöstliche Außenstadt',
        districts: ['Schleifweg', 'Schoppershof', 'Schafhof', 'Marienberg', 'Ziegelstein', 'Mooshof', 'Buchenbühl', 'Flughafen'],
      },
      {
        name: 'Östliche Außenstadt',
        districts: [
          'St. Jobst',
          'Erlenstegen',
          'Mögeldorf',
          'Schmausenbuckstraße',
          'Laufamholz',
          'Zerzabelshof',
          'Fischbach bei Nürnberg',
          'Brunn',
        ],
      },
    ],
  },
}
