export type OfficialLink = {
  label: string;
  url: string;
};

export type EntryRequirements = {
  passportValidity: string;
  visaSummary: string;
  arrivalCardOrDeclaration: string;
  officialSourceNote: string;
  officialLinks: OfficialLink[];
  importantNotes: string[];
};

export type EmergencyContact = {
  label: string;
  number: string;
};

export type EmergencyNumbers = EmergencyContact & {
  additionalContacts?: EmergencyContact[];
  notes: string[];
};

export type AirportTransferOption = {
  mode: string;
  typicalTime: string;
  typicalCost: string;
  bestFor: string;
  notes: string;
};

export type AirportToCity = {
  airportName: string;
  options: AirportTransferOption[];
};

export type HandyPhrase = {
  english: string;
  local: string;
  pronunciation: string;
  context: string;
};

export type BusinessEtiquette = {
  summary: string;
  tips: string[];
};

export type FoodAndPracticalities = {
  tapWater: string;
  tipping: string;
  dietaryNotes: string;
  commonFoodTips: string;
  usefulPhrases: string[];
};

export type MoneyAndPayments = {
  currency: string;
  conversion: string;
  cardAcceptance: string;
  cashNotes: string;
  tipping: string;
  roughCostExamples: string[];
  roughCostContext?: {
    reviewedDate: string;
    note: string;
    sources: OfficialLink[];
  };
};

export type TransportApp = {
  name: string;
  useCase: string;
  notes: string;
};

export type EsimOption = {
  name: string;
  bestFor: string;
  notes: string;
};

export type Communications = {
  bestMobileNetwork: string;
  networkWhy: string;
  esimOptions: EsimOption[];
};

export type ArrivalGuide = {
  scope: string;
  steps: string[];
  lateArrival: {
    serviceWindow: string;
    fallback: string;
    costNote: string;
  };
  reviewedDate: string;
  sources: OfficialLink[];
};

export type QuickFacts = {
  timeZone: string;
  plugs: string;
  power: string;
  seasonalWeather: string;
  reviewedDate: string;
  sources: OfficialLink[];
};

export type CountryBrief = {
  // Optional so previously saved offline briefs remain readable.
  arrivalGuide?: ArrivalGuide;
  quickFacts?: QuickFacts;
  countryCode: string;
  countryName: string;
  capitalOrMainCity: string;
  primaryAirport: string;
  arrivalEssentials: string[];
  airportToCity: AirportToCity;
  entryRequirements: EntryRequirements;
  handyPhrases: HandyPhrase[];
  businessEtiquette: BusinessEtiquette;
  foodAndPracticalities: FoodAndPracticalities;
  moneyAndPayments: MoneyAndPayments;
  communications: Communications;
  localTransportApps: TransportApp[];
  emergencyNumbers: EmergencyNumbers;
  lastReviewedDate: string;
  disclaimer: string;
};

export type CountrySummary = Pick<
  CountryBrief,
  "countryCode" | "countryName" | "capitalOrMainCity" | "primaryAirport" | "lastReviewedDate"
>;
