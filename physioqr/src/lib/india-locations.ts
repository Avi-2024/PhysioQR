import data from './india-locations.json';

export type IndianState = { name: string; isoCode: string };
export type IndianCity = { name: string; latitude?: string; longitude?: string };

const states: IndianState[] = data.states;
const citiesByState: Record<string, string[]> = data.citiesByState;

export function getIndianStates(): IndianState[] {
  return states;
}

export function getCitiesOfIndianState(stateIsoCode: string): IndianCity[] {
  if (!stateIsoCode) return [];
  const list = citiesByState[stateIsoCode] || [];
  return list.map((name) => ({ name }));
}

// Drop-in compatible wrappers matching country-state-city interface
export const State = {
  getStatesOfCountry: (countryCode: string): IndianState[] => {
    if (countryCode !== 'IN') return [];
    return states;
  },
};

export const City = {
  getCitiesOfState: (countryCode: string, stateIsoCode: string): IndianCity[] => {
    if (countryCode !== 'IN') return [];
    return getCitiesOfIndianState(stateIsoCode);
  },
};
