import type { Team, Region } from '../types';

function makeTeams(region: Region, teams: [number, string][]): Team[] {
  return teams.map(([seed, name], i) => ({
    id: regionOffset(region) + i,
    name,
    seed,
    region,
  }));
}

function regionOffset(region: Region): number {
  switch (region) {
    case 'East': return 0;
    case 'West': return 16;
    case 'South': return 32;
    case 'Midwest': return 48;
  }
}

const eastTeams: [number, string][] = [
  [1, 'Duke'], [16, 'Robert Morris'],
  [8, 'Wisconsin'], [9, 'Drake'],
  [5, 'Michigan St.'], [12, 'UC San Diego'],
  [4, 'Arizona'], [13, 'Yale'],
  [6, 'BYU'], [11, 'VCU'],
  [3, 'Texas Tech'], [14, 'Lipscomb'],
  [7, 'UCLA'], [10, 'Vanderbilt'],
  [2, 'Alabama'], [15, 'Troy'],
];

const westTeams: [number, string][] = [
  [1, 'Florida'], [16, 'Norfolk St.'],
  [8, 'UConn'], [9, 'Oklahoma'],
  [5, 'Memphis'], [12, 'Colorado St.'],
  [4, 'Maryland'], [13, 'Grand Canyon'],
  [6, 'Missouri'], [11, 'San Diego St.'],
  [3, 'Texas A&M'], [14, 'Vermont'],
  [7, 'Kansas'], [10, 'Arkansas'],
  [2, 'St. John\'s'], [15, 'Omaha'],
];

const southTeams: [number, string][] = [
  [1, 'Auburn'], [16, 'Alabama St.'],
  [8, 'Louisville'], [9, 'Creighton'],
  [5, 'Oregon'], [12, 'Liberty'],
  [4, 'Purdue'], [13, 'High Point'],
  [6, 'Illinois'], [11, 'Xavier'],
  [3, 'Kentucky'], [14, 'Troy St.'],
  [7, 'Clemson'], [10, 'New Mexico'],
  [2, 'Michigan'], [15, 'Bryant'],
];

const midwestTeams: [number, string][] = [
  [1, 'Houston'], [16, 'SIU Edwardsville'],
  [8, 'Gonzaga'], [9, 'Georgia'],
  [5, 'Marquette'], [12, 'UC Irvine'],
  [4, 'Iowa St.'], [13, 'Vermont'],
  [6, 'Cincinnati'], [11, 'Boise St.'],
  [3, 'Tennessee'], [14, 'Morehead St.'],
  [7, 'Saint Mary\'s'], [10, 'NC State'],
  [2, 'Baylor'], [15, 'Colgate'],
];

export const ALL_TEAMS: Team[] = [
  ...makeTeams('East', eastTeams),
  ...makeTeams('West', westTeams),
  ...makeTeams('South', southTeams),
  ...makeTeams('Midwest', midwestTeams),
];

export function getTeamsByRegion(region: Region): Team[] {
  return ALL_TEAMS.filter(t => t.region === region);
}

export function getTeamById(id: number): Team | undefined {
  return ALL_TEAMS.find(t => t.id === id);
}

// Returns team for a given region and seed position index (0-15 in bracket order)
// Bracket order: 1v16, 8v9, 5v12, 4v13, 6v11, 3v14, 7v10, 2v15
export function getTeamByRegionSeedIndex(region: Region, index: number): Team {
  const offset = regionOffset(region);
  return ALL_TEAMS[offset + index];
}
