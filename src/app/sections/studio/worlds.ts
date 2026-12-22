// Planet names and orbital periods are from NASA's Exoplanet Catalog.
// Both the orbital illustrations and the ecosystems are artistic interpretations.
export const destinations = [
  { id: 'studio', name: 'TRAPPIST-1 e', days: 6.1, glow: '#1b867b', focus: '83% 43%' },
  { id: 'services', name: 'Kepler-186 f', days: 129.9, glow: '#a04339', focus: '78% 39%' },
  { id: 'approach', name: 'TOI-700 d', days: 37.4, glow: '#116baf', focus: '71% 42%' },
  { id: 'difference', name: 'Proxima Centauri b', days: 11.2, glow: '#a95521', focus: '57% 43%' },
  { id: 'shift', name: 'Kepler-62 f', days: 267.3, glow: '#4779ac', focus: '59% 47%' },
  { id: 'faq', name: 'Kepler-1649 c', days: 19.5, glow: '#704196', focus: '75% 46%' }
] as const;

export const studioPages: readonly string[] = destinations.map(world => world.id);

export function planetSlug(name: string): string {
  return name.toLowerCase().replaceAll(' ', '-');
}
