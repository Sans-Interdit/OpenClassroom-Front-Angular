import { CountryInfos } from "./country-infos";

export interface DashboardInfos {
  ids : number[];
  totalCountries: number;
  maxParticipations: number;
  totalMedalsAllCountries: number[];
  countries: string[];
}