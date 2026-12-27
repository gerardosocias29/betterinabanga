export interface ElectionWinner {
  name: string
  party: string
}

export interface CityElection {
  year: number
  mayor: ElectionWinner | null
  viceMayor: ElectionWinner | null
}

export interface ElectionSupplementSource {
  year: number
  url: string
}

export const electionSourceUrl = 'https://dynasties.bettergov.ph/province/bohol/inabanga'
export const electionSupplementSources: ElectionSupplementSource[] = [
  {
    year: 2007,
    url: 'https://dynasties.bettergov.ph/province/bohol/inabanga?year=2007',
  },
  {
    year: 2010,
    url: 'https://dynasties.bettergov.ph/province/bohol/inabanga?year=2010',
  },
  {
    year: 2013,
    url: 'https://dynasties.bettergov.ph/province/bohol/inabanga?year=2013',
  },
]

export const cityElections: CityElection[] = [
  {
    year: 2001,
    mayor: { name: 'Josephine Socorro Jumamoy', party: 'PDP-Laban' },
    viceMayor: { name: 'Hermogenes Cenabre Jr.', party: 'PDP-Laban' },
  },
  {
    year: 2004,
    mayor: { name: 'Josephine Jumamoy', party: 'Lakas-CMD' },
    viceMayor: { name: 'Hermogenes Cenabre Jr.', party: 'Lakas-CMD' },
  },
  {
    year: 2007,
    mayor: { name: 'Jose Jumamoy', party: 'Lakas-CMD' },
    viceMayor: { name: 'Wenceslao Lao', party: 'Lakas-CMD' },
  },
  {
    year: 2010,
    mayor: { name: 'Jose Jumamoy', party: 'Lakas-Kampi-CMD' },
    viceMayor: { name: 'Wenceslao Lao', party: 'Lakas-Kampi-CMD' },
  },
  {
    year: 2013,
    mayor: { name: 'Josephine Socorro Jumamoy', party: 'Liberal Party' },
    viceMayor: { name: 'Rodrigo Jumamoy', party: 'Liberal Party' },
  },
  {
    year: 2016,
    mayor: { name: 'Roygie Jumamoy', party: 'Liberal Party' },
    viceMayor: { name: 'Ronie Jumamoy', party: 'Liberal Party' },
  },
  {
    year: 2019,
    mayor: { name: 'Roygie Jumamoy', party: 'NUP' },
    viceMayor: { name: 'Ronie Jumamoy', party: 'NUP' },
  },
  {
    year: 2022,
    mayor: { name: 'Jono Jumamoy', party: 'NUP' },
    viceMayor: { name: 'Roygie Jumamoy', party: 'NUP' },
  },
  {
    year: 2025,
    mayor: { name: 'Dexter M. Ancla', party: 'Lakas-CMD' },
    viceMayor: { name: 'Hermogenes C. Cenabre Jr.', party: 'Lakas-CMD' },
  },
]
