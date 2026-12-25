export interface Fuente { t: string; u?: string; n?: string }
const P = 'https://www.dges.edu.uy/sites/default/files/Planes_programas/2026/';
const prog = (t: string, r: string): Fuente => ({ t: `ANEP-DGES. Programa de ${t}. Revisión 2026.`, u: P + r.split('/').map(encodeURIComponent).join('/') });
export const INDICE_OFICIAL = 'https://www.dges.edu.uy/propuesta-educativa/programas-de-asignatura';
export const FUENTES: Record<string, Fuente> = {
  cfq7: prog('Ciencias Físico-Químicas, 7.º EBI', 'Cs-fisico-quimicas/EBI Ciencias Físico-Químicas 7º.pdf'), cfq8: prog('Ciencias Físico-Químicas, 8.º EBI', 'Cs-fisico-quimicas/EBI Ciencias Físico-Químicas 8º.pdf'),
  fis9: prog('Física, 9.º EBI', 'Fisica/EBI/EBI Física 9º.pdf'), qui9: prog('Química, 9.º EBI', 'Quimica/EBI/EBI Química 9º Año.pdf'),
  fis10: prog('Física, 1.º EMS', 'Fisica/EMS/EMS Física 1er año.pdf'), qui10: prog('Química, 1.º EMS', 'Quimica/EMS/EMS Química 1er Año.pdf'), ast10: prog('Astronomía, 1.º EMS', 'Astronomia/EMS Astronomía 1er año.pdf'),
  fis11: prog('Física, 2.º EMS (Ciencias y Tecnología)', 'Fisica/EMS/EMS CT Física (t_p) 2º.pdf'), fis11cv: prog('Física, 2.º EMS (Ciencias de la Vida)', 'Fisica/EMS/EMS CV Física (t_p) 2º.pdf'), qui11: prog('Química, 2.º EMS', 'Quimica/EMS/EMS Química 2do Año.pdf'),
  fis12: prog('Física, 3.º EMS (Ciencias y Tecnología)', 'Fisica/EMS/EMS CT Física (t_p) 3º.pdf'), fis12cv: prog('Física, 3.º EMS (Ciencias de la Vida)', 'Fisica/EMS/EMS CV Física (t_p) 3º.pdf'), fis12cad: prog('Física, 3.º EMS (Ciencias, Arte y Diseño)', 'Fisica/EMS/EMS CAD Física CTA (t_p) 3º.pdf'), qui12: prog('Química, 3.º EMS', 'Quimica/EMS/EMS Química 3er Año.pdf'),
  'ley-metrologia': { t: 'Uruguay. Ley N.º 15.298, sistema legal de unidades de medida (1982).', u: 'https://www.impo.com.uy/bases/leyes/15298-1982' },
  unit: { t: 'Instituto Uruguayo de Normas Técnicas (UNIT). Norma UNIT 200, accesibilidad de las personas al medio físico.', u: 'https://www.unit.org.uy' },
  miem: { t: 'Ministerio de Industria, Energía y Minería. Balance Energético Nacional.', u: 'https://www.gub.uy/ministerio-industria-energia-mineria/' },
  bipm: { t: 'Oficina Internacional de Pesas y Medidas (BIPM). El Sistema Internacional de Unidades, 9.ª ed.', u: 'https://www.bipm.org/en/publications/si-brochure' },
  crc: { t: 'Rumble, J. (ed.). CRC Handbook of Chemistry and Physics. CRC Press.', n: 'Obra de referencia impresa para propiedades de materiales.' },
  nist: { t: 'NIST Chemistry WebBook, SRD 69.', u: 'https://webbook.nist.gov/chemistry/' },
  'openstax-fisica': { t: 'OpenStax. Física universitaria (vols. 1 a 3). Licencia CC BY.', u: 'https://openstax.org/details/books/f%C3%ADsica-universitaria-volumen-1' },
  'openstax-quimica': { t: 'OpenStax. Química 2ed. Licencia CC BY.', u: 'https://openstax.org/details/books/qu%C3%ADmica-2ed' },
  'openstax-biologia': { t: 'OpenStax. Biology 2e. Licencia CC BY (en inglés).', u: 'https://openstax.org/details/books/biology-2e' },
  'openstax-astronomia': { t: 'OpenStax. Astronomy 2e. Licencia CC BY (en inglés).', u: 'https://openstax.org/details/books/astronomy-2e' },
  lighton: { t: 'Lighton, J. R. B., Brownell, P. H., Joos, B. y Turner, R. J. (2001). Low metabolic rate in scorpions. Journal of Experimental Biology, 204, 607-613. El ajuste para arañas sale de Piñanez Espejo y otros (2025), Ecology.', u: 'https://doi.org/10.1002/ecy.70231' },
  tanaka: { t: 'Tanaka, H., Monahan, K. D. y Seals, D. R. (2001). Age-predicted maximal heart rate revisited. Journal of the American College of Cardiology, 37(1), 153-156.' },
  hollands: { t: 'Hollands, K. G. T., Unny, T. E., Raithby, G. D. y Konicek, L. (1976). Free convective heat transfer across inclined air layers. Journal of Heat Transfer, 98(2), 189-193.' },
  iupac: { t: 'IUPAC. Tabla periódica de los elementos y pesos atómicos estándar.', u: 'https://iupac.org/what-we-do/periodic-table-of-elements/' },
  pubchem: { t: 'PubChem, National Library of Medicine (EE. UU.).', u: 'https://pubchem.ncbi.nlm.nih.gov' },
  sga: { t: 'Naciones Unidas (UNECE). Sistema Globalmente Armonizado de clasificación y etiquetado de productos químicos (SGA).', u: 'https://unece.org/transport/dangerous-goods/ghs-pictograms' },
  iaea: { t: 'Organismo Internacional de Energía Atómica. Live Chart of Nuclides.', u: 'https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html' },
  niosh: { t: 'NIOSH (1998). Criteria for a Recommended Standard: Occupational Noise Exposure, pub. 98-126.', u: 'https://www.cdc.gov/niosh/docs/98-126/' },
  noaa: { t: 'NOAA. Calculadora del campo magnético terrestre.', u: 'https://www.ngdc.noaa.gov/geomag/calculators/magcalc.shtml' },
  nasa: { t: 'NASA. Planetary Fact Sheet.', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
  ipcc: { t: 'IPCC (2021). Sexto Informe de Evaluación, Grupo de Trabajo I.', u: 'https://www.ipcc.ch/report/ar6/wg1/' },
  pveducation: { t: 'Honsberg, C. y Bowden, S. PVEducation: masa de aire e irradiancia.', u: 'https://www.pveducation.org' },
};
