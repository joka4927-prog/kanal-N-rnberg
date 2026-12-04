import type { PostSeed } from './blog'
import { callout, h2, ol, p, pt, ul } from './pt'

/**
 * Overview of the recurring inspection duty per town. Every interval comes from the bylaw or
 * the operator's own page; the source is listed in the reviewNotes of the linked town page.
 * Nürnberg: nuernberg.de/internet/sun/grundstuecksentwaesserung_wuep.html (read 2026-12-03).
 * Schwabach: § 12 (1) EWS, as of 12/2017 (read 2026-12-03). Check once a year.
 */
export const dichtheitspruefung: PostSeed = {
  slug: 'dichtheitspruefung-abwasserleitung-fristen-nuernberg',
  title: 'Dichtheitsprüfung der Abwasserleitung: Fristen in Nürnberg und Umgebung',
  excerpt:
    'In Nürnberg alle 25 Jahre, in Wendelstein alle zehn: Wie oft private Abwasserleitungen geprüft werden müssen, legt jede Gemeinde selbst fest. Die Fristen der Region im Überblick und was bei der Kanalprüfung passiert.',
  categorySlug: 'kanaltechnik',
  publishedAt: '2026-12-03T08:50:00Z',
  serviceSlugs: ['kanalinspektion', 'kanalreinigung'],
  citySlugs: [],
  seoTitle: 'Dichtheitsprüfung Abwasserleitung: Fristen in Nürnberg',
  metaDescription:
    'Dichtheitsprüfung der Abwasserleitung in Bayern: Pflicht, Ablauf und die Fristen für Nürnberg, Fürth, Schwabach, Bamberg, Lauf und weitere Orte.',
  body: pt(
    p(
      'Wer ein Haus mit Anschluss an den Schmutz- oder Mischwasserkanal besitzt, muss seine Leitungen in regelmäßigen Abständen prüfen lassen. Ein bayernweit einheitliches Datum gibt es nicht. Maßgeblich ist die Entwässerungssatzung Ihrer Gemeinde. Für viele Orte rund um Nürnberg haben wir die Fristen nachgelesen und hier zusammengestellt.',
    ),
    h2('Wie oft muss geprüft werden?'),
    p('Die Angaben gelten für normales Abwasser aus Wohnhäusern, Stand Dezember 2026:'),
    ul([
      '**Alle 10 Jahre:** [Wendelstein](intern:city/wendelstein)',
      '**Alle 20 Jahre:** [Altdorf](intern:city/altdorf-bei-nuernberg), [Amberg](intern:city/amberg), [Bamberg](intern:city/bamberg), [Burgthann](intern:city/burgthann), [Forchheim](intern:city/forchheim), [Fürth](intern:city/fuerth), [Herzogenaurach](intern:city/herzogenaurach), [Hilpoltstein](intern:city/hilpoltstein), [Höchstadt an der Aisch](intern:city/hoechstadt-an-der-aisch), [Neumarkt](intern:city/neumarkt-in-der-oberpfalz), [Neustadt an der Aisch](intern:city/neustadt-an-der-aisch) und [Schwabach](intern:city/schwabach)',
      '**Alle 25 Jahre:** [Nürnberg](https://www.nuernberg.de/internet/sun/grundstuecksentwaesserung_wuep.html), [Feucht](intern:city/feucht), [Oberasbach](intern:city/oberasbach), [Stein](intern:city/stein) und [Zirndorf](intern:city/zirndorf)',
      '**Alle 30 Jahre:** [Lauf an der Pegnitz](intern:city/lauf-an-der-pegnitz), nachdem der erste Nachweis vorliegt',
    ]),
    p(
      'Kürzere Fristen gelten oft im Wasserschutzgebiet und für gewerbliches Abwasser. In Nürnberg sind es dann zehn beziehungsweise 15 Jahre. Steht Ihr Ort nicht in der Liste, finden Sie die Regel in der Entwässerungssatzung auf der Website der Gemeinde oder Sie fragen beim Tiefbauamt. Satzungen ändern sich, deshalb ist die aktuelle Fassung entscheidend.',
    ),
    h2('Welche Leitungen sind gemeint?'),
    p(
      'Geprüft werden Leitungen, die man nicht sehen kann: im Erdreich und unter dem Gebäude, dazu Schächte. Rohre im Haus, die frei an der Wand oder unter der Kellerdecke verlaufen, sind in der Regel ausgenommen. Das gilt auch für reine Regenwasserleitungen, die in einen eigenen Regenkanal münden.',
    ),
    p(
      'Achten Sie auf das Stück unter der Straße. In Nürnberg zählt der Anschlusskanal bis zum öffentlichen Kanal zur privaten Anlage, auch unter Gehweg und Fahrbahn. In anderen Orten endet Ihre Zuständigkeit am Kontrollschacht oder an der Grundstücksgrenze. Was bei Ihnen gilt, steht auf der jeweiligen Ortsseite.',
    ),
    h2('Kamera oder Wasserdruck?'),
    p(
      'Für bestehende Leitungen genügt meistens eine Kamerabefahrung. Das [Bayerische Landesamt für Umwelt](https://www.lfu.bayern.de/buerger/doc/uw_110_private_abwasserleitungen_pruefen_sanieren.pdf) nennt drei Fälle, in denen eine Druckprüfung mit Wasser oder Luft nötig werden kann: wenn die Kamera nicht durchkommt, im Wasserschutzgebiet oder wenn die Satzung es verlangt. Nach einer Neuverlegung oder einem Schlauchliner gehört die Druckprüfung immer dazu.',
    ),
    h2('So läuft die Kanalprüfung ab'),
    ol([
      '**Pläne suchen.** Der Entwässerungsplan liegt oft bei den Bauunterlagen. Fehlt er, hilft die Gemeinde. In Nürnberg können Sie Kopien bei der Stadtentwässerung anfordern.',
      '**Zugang freilegen.** Kontrollschacht und Reinigungsöffnungen müssen erreichbar sein. Manchmal liegt der Deckel unter Pflaster oder hinter einem Regal.',
      '**Leitung reinigen.** Ablagerungen verdecken Risse. Deshalb wird vor der Aufnahme [gespült](intern:service/kanalreinigung).',
      '**Befahren und dokumentieren.** Sie bekommen Video, Bericht und eine Skizze, aus der hervorgeht, welche Strecke geprüft wurde.',
      '**Protokoll einreichen.** Frist und Formular bestimmt die Gemeinde. Einige Satzungen setzen vier Wochen an.',
    ]),
    callout(
      'tip',
      'Wer darf prüfen?',
      'Verlangt wird ein fachlich geeignetes Unternehmen. Die Stadt Nürnberg nennt als Anhaltspunkte den Güteschutz Kanalbau (Gruppe I), den Verband VDRK (Gruppe I-GE) oder einen DWA-KI-Pass. Fragen Sie vor dem Auftrag, ob Ihre Gemeinde das Protokoll der Firma anerkennt.',
    ),
    h2('Was passiert, wenn ein Schaden gefunden wird?'),
    p(
      'Nicht jeder Befund ist eilig. Das Landesamt empfiehlt nach DIN 1986-30, große Schäden kurzfristig zu beheben, spätestens innerhalb von sechs Monaten. Für mittlere Schäden gelten bis zu fünf Jahre als vertretbar, kleine können bis zur nächsten Prüfung warten. Setzt Ihre Gemeinde eine Frist, geht diese vor. Welche Reparaturen es gibt, lesen Sie im Beitrag [Wurzeln im Abwasserrohr](intern:post/wurzeln-im-abwasserrohr).',
    ),
    h2('Was kostet die Prüfung und wie lässt sich sparen?'),
    p(
      'Der Preis richtet sich nach der Länge der Leitung, der Zahl der Abzweige, dem Zugang und dem Aufwand für die Reinigung. Drei Dinge helfen:',
    ),
    ul([
      '**Mit Nachbarn zusammentun.** Bei mehreren Häusern in einer Straße fällt die Anfahrt nur einmal an. Das Landesamt hält bei gemeinsamer Beauftragung deutliche Einsparungen für möglich.',
      '**Mit anderen Arbeiten verbinden.** Prüfen Sie, bevor die Einfahrt gepflastert oder das Bad saniert wird.',
      '**Steuer nicht vergessen.** Der Bundesfinanzhof hat die [Dichtheitsprüfung als Handwerkerleistung](https://www.lto.de/recht/nachrichten/n/bfh-urteil-vir113-handwerkerleistung-steurbeguenstigung-gutachtertaetigkeit-dichtigkeitspruefung) anerkannt (Az. VI R 1/13). Begünstigt sind die Arbeitskosten, wenn Sie die Rechnung überweisen.',
    ]),
    h2('Post von der Gemeinde? So unterstützen wir Sie'),
    p(
      'Viele Eigentümer beschäftigen sich erst mit dem Thema, wenn ein Schreiben im Briefkasten liegt. Schauen Sie darin nach zwei Dingen: bis wann der Nachweis fällig ist und welche Unterlagen die Gemeinde sehen will. Rufen Sie uns dann an. Das übernehmen wir für Sie:',
    ),
    ul([
      '**Leitung säubern:** Bei der [Kanalreinigung](intern:service/kanalreinigung) spülen wir Fett, Sand und Schlamm heraus, damit die Kamera freie Sicht auf die Rohrwand hat.',
      '**Leitung filmen:** Die [Kanalinspektion](intern:service/kanalinspektion) zeigt Verlauf, Material und Schäden. Die Aufnahmen behalten Sie für Ihre Unterlagen.',
      '**Hindernisse entfernen:** Versperren Wurzeln oder harte Ablagerungen den Weg, fräsen wir das Rohr vorher frei.',
    ]),
    p(
      'Sagen Sie uns bei der Anfrage, in welchem Ort das Haus steht und wie alt es ungefähr ist. Dann klären wir vorab, welche Unterlagen und Nachweise dort verlangt werden.',
    ),
  ),
}
