// Bildquellen der Fachzeichnungen (alle von Wikimedia Commons, Stand 14.11.2026).
// Als .js statt .json, weil die App auch per file:// läuft (dort ist fetch gesperrt).
// Fremde Grafiken werden UNVERÄNDERT eingebunden; Beschriftung, Hotspots und Quiz liegen als eigene Ebene darüber.
// SVG-Dateien liegen als von Wikimedia vorberechnete PNG-Fassung vor (Endung .svg.png).
// Eintrag: [Datei im Ordner, Original-Dateiname auf Commons, Urheber, Lizenz, optional: Vermerk „nachgezeichnet in …“]
// Lizenzen von Hund (Ellenberger/Baum), Vogel (BIODIDAC/mario modesto), Frosch (Boulenger) und Eidechse (Hopley) am 16.11.2026 auf Commons geprüft.
(function () {
  const LIZ = {
    'PD': ['gemeinfrei', ''],
    'CC0': ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
    'CC BY 2.5': ['CC BY 2.5', 'https://creativecommons.org/licenses/by/2.5/'],
    'CC BY 3.0': ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
    'CC BY 4.0': ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
    'CC BY-SA 3.0': ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
    'CC BY-SA 4.0': ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/']
  };
  const LISTE = [
    ['Human_skeleton_front_-_no_labels.svg', 'Human skeleton front - no labels.svg', 'Mariana Ruiz Villarreal (LadyofHats), Beschriftung entfernt von Mikael Häggström', 'PD'],
    ['Human_skeleton_front_de.svg', 'Human skeleton front de.svg', 'Furfur, nach Mariana Ruiz Villarreal (LadyofHats)', 'CC BY-SA 3.0'],
    ['Human_skull_lateral_view.jpg', 'Human skull lateral view.jpg', 'Patrick J. Lynch, medical illustrator', 'CC BY 2.5'],
    ['Human_skull_side_simplified_(bones).svg', 'Human skull side simplified (bones).svg', 'Mariana Ruiz Villarreal (LadyofHats)', 'PD'],
    ['Menschlicher_Schädel_Knochen_seitlich.svg.png', 'Menschlicher Schädel Knochen seitlich.svg', 'Mariana Ruiz Villarreal (LadyofHats), übersetzt von Geraldbaeck', 'CC0'],
    ['202109_frontal_section_through_hip_joint.svg.png', '202109 frontal section through hip joint.svg', 'DataBase Center for Life Science (DBCLS)', 'CC BY 4.0'],
    ['202107_Sagittal_section_through_the_elbow_joint.svg.png', '202107 Sagittal section through the elbow joint.svg', 'DataBase Center for Life Science (DBCLS)', 'CC BY 4.0'],
    ['907_Synovial_Joints.jpg', '907 Synovial Joints.jpg', 'OpenStax College', 'CC BY 3.0'],
    ['Scheme_human_hand_bones-de.svg.png', 'Scheme human hand bones-de.svg', 'Mariana Ruiz Villarreal (LadyofHats); Nyks; Übersetzung Uwe Gille', 'PD'],
    ['202110_Dorsal_view_of_bones_of_right_foot.svg.png', '202110 Dorsal view of bones of right foot.svg', 'DataBase Center for Life Science (DBCLS)', 'CC BY 4.0'],
    ['202111_Medial_view_of_bones_of_right_foot.svg.png', '202111 Medial view of bones of right foot.svg', 'DataBase Center for Life Science (DBCLS)', 'CC BY 4.0'],
    ['Dog_anatomy_lateral_skeleton_view_(full).jpg', 'Dog anatomy lateral skeleton view (full).jpg', 'Wilhelm Ellenberger, Hermann Baum (Zeichnung: Hermann Dittrich)', 'PD', 'nachgezeichnet in biologie4.js (Wirbeltierklassen): Hundeumriss, Haltung, Knochenlage'],
    ['Skeleton_of_a_dog-empty.svg.png', 'Skeleton of a dog-empty.svg', 'A. Spielhoff, nach Przemek Maksim', 'CC BY-SA 3.0'],
    ['Skeleton_diagram_of_a_cat.svg.png', 'Skeleton diagram of a cat.svg', 'Przemek Maksim', 'CC BY-SA 3.0'],
    ['Das_Rind,_Tafel_3.jpg', 'Das Rind, Tafel 3.jpg', 'Hermann Dittrich; Wilhelm Ellenberger, Hermann Baum', 'PD'],
    ['The_Hog_-_Skeleton_of_the_Pig.png', 'The Hog - Skeleton of the Pig.png', 'William Harvey (Illustrator)', 'PD'],
    ['Skeleton_with_outline_of_a_horse.png', 'Skeleton with outline of a horse.png', 'Karl Rothe, Ferdinand Frank, Josef Steigl', 'PD'],
    ['Horse_anatomy.svg.png', 'Horse anatomy.svg', 'Wikipedian Prolific, Vektor: Wilfredor', 'CC BY-SA 3.0'],
    ['Squelette_oiseau.svg.png', 'Squelette oiseau.svg', 'BIODIDAC; Vektor: mario modesto', 'CC BY 2.5', 'nachgezeichnet in biologie4.js (Wirbeltierklassen): Formen von Brustbein, Becken, Flügel – nach BIODIDAC / mario modesto, CC BY 2.5 (Commons: wahlweise CC BY 2.5, GFDL oder CC BY-SA 3.0)'],
    ['Rana_skeleton.png', 'Rana skeleton.png', 'George A. Boulenger (The Fauna of British India, 1890)', 'PD', 'nachgezeichnet in biologie4.js (Wirbeltierklassen): Froschknochen'],
    ['Skeleton_of_Lizard.png', 'Skeleton of Lizard.png', 'Catherine Cooper Hopley (British Reptiles and Batrachians, 1888)', 'CC0', 'nachgezeichnet in biologie4.js (Wirbeltierklassen): Eidechsenknochen'],
    ['FMIB_50414_Skeleton_of_the_Common_Perch.jpeg', 'FMIB 50414 Skeleton of the Common Perch.jpeg', 'Charles Bevalet', 'PD'],
    ['Skull_of_a_dog.png', 'Skull of a dog.png', 'Karl Rothe, Ferdinand Frank, Josef Steigl', 'PD'],
    ['Skull_of_a_wild_hoag.png', 'Skull of a wild hoag.png', 'Karl Rothe, Ferdinand Frank, Josef Steigl', 'PD'],
    ['Skull_of_a_dog_diagram.svg.png', 'Skull of a dog diagram.svg', 'Przemek Maksim', 'CC BY-SA 3.0'],
    ['Types_of_teeth.svg.png', 'Types of teeth.svg', 'Bizhan Khodabandeh', 'CC BY-SA 4.0'],
    ['Schematic_section_tooth.svg.png', 'Schematic section tooth.svg', 'Uwemuell', 'PD'],
    ['202402_Tooth_Structure.svg.png', '202402 Tooth Structure.svg', 'DataBase Center for Life Science (DBCLS)', 'CC BY 4.0'],
    ['Digestive_system_without_labels.svg.png', 'Digestive system without labels.svg', 'Mariana Ruiz Villarreal, Jmarchn', 'PD'],
    ['Digestive_system_diagram_de.svg', 'Digestive system diagram de.svg', 'Mariana Ruiz Villarreal, Jmarchn; deutsch: BMK', 'PD'],
    ['Scheme_cat_anatomy-en.svg.png', 'Scheme cat anatomy-en.svg', 'Persian Poet Gal (PNG), Surachit (SVG)', 'CC BY-SA 3.0'],
    ['Heart_diagram-de.svg.png', 'Heart diagram-de.svg', 'ZooFari; deutsch: Mr.Average', 'CC BY-SA 3.0'],
    ['Diagram_of_the_human_heart_(cropped)_de.svg.png', 'Diagram of the human heart (cropped) de.svg', 'Jakov (nach Wapcaplet/Yaddah)', 'CC BY-SA 3.0'],
    ['Diagram_of_human_eye_without_labels.svg.png', 'Diagram of human eye without labels.svg', 'Jmarchn (nach Rhcastilhos)', 'CC BY-SA 3.0'],
    ['Auge_(schematisch)_vereinfachte_Beschriftung.svg.png', 'Auge (schematisch) vereinfachte Beschriftung.svg', 'Talos, koloriert von Jakov', 'CC BY-SA 3.0'],
    ['202108_Ear_structure.svg.png', '202108 Ear structure.svg', 'DataBase Center for Life Science (DBCLS)', 'CC BY 4.0'],
    ['Anatomy_of_the_Human_Ear_blank.svg.png', 'Anatomy of the Human Ear blank.svg', 'Chittka L, Brockmann A; bearbeitet von M. Komorniczak', 'CC BY 2.5'],
    ['Retina_de.svg.png', 'Retina de.svg', 'Pancrat', 'CC BY-SA 4.0'],
    ['Complete_neuron_cell_diagram_de.svg.png', 'Complete neuron cell diagram de.svg', 'Mariana Ruiz Villarreal (LadyofHats); deutsch: NEUROtiker', 'PD'],
    ['Complete_neuron_cell_diagram_without_text.svg.png', 'Complete neuron cell diagram without text.svg', 'Mariana Ruiz Villarreal (LadyofHats); Harvie', 'PD'],
    ['Animal_cell_structure_de.svg.png', 'Animal cell structure de.svg', 'Mariana Ruiz Villarreal (LadyofHats)', 'PD'],
    ['Animal_cell_structure_no_text.svg.png', 'Animal cell structure no text.svg', 'Mariana Ruiz Villarreal (LadyofHats); HoverFly', 'PD'],
    ['Pflanzenzelle-beschriftet.svg.png', 'Pflanzenzelle-beschriftet.svg', 'A. Spielhoff', 'CC BY 4.0'],
    ['Prunus_longitudinal_half_cut_flower_ovary_style_stamens_hypanthium.svg.png', 'Prunus longitudinal half cut flower ovary style stamens hypanthium.svg', 'RoRo (nach Foto von Gerald Carr)', 'PD'],
    ['Mature_flower_diagram.svg.png', 'Mature flower diagram.svg', 'Mariana Ruiz Villarreal (LadyofHats)', 'PD'],
    ['Paramecium-anatomy_diagram.svg.png', 'Paramecium-anatomy diagram.svg', 'MateuszK (pl.wikipedia)', 'PD'],
    ['Paramecium_diagram.svg.png', 'Paramecium diagram.svg', 'Deuterostome', 'CC BY-SA 4.0']
  ];
  const Q = {};
  for (const [datei, original, autor, liz, vermerk] of LISTE) {
    const [lizenz, lizenzUrl] = LIZ[liz];
    Q[datei] = {
      datei, original, autor, lizenz, lizenzUrl, vermerk: vermerk || '', /* vermerk: wo die Vorlage in der App nachgezeichnet wurde */
      seite: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(original.replace(/ /g, '_')),
      // Kurzzeile unter der Grafik (Przemek Maksim wünscht die Nennung sichtbar an der Grafik → immer sichtbar)
      zeile: `Bild: ${autor} · ${lizenz} · Wikimedia Commons`
    };
  }
  window.L = window.L || {};
  L.QUELLEN = Q;
})();
