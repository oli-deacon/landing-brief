import type { CountryBrief, CountrySummary, EmergencyNumbers } from "../../types";

const COUNTRY_INDEX_URL = "/data/countries/index.json";
const COUNTRY_INDEX_CACHE_KEY = "landingbrief.country-index";
const COUNTRY_BRIEF_CACHE_PREFIX = "landingbrief.country-brief";

type CachedSource = "network" | "cache";

type CountryIndexAsset = CountrySummary & {
  file: string;
};

export type CachedResult<T> = {
  data: T;
  source: CachedSource;
  cachedAt: string | null;
};

// Cached JSON is treated as public content for offline viewing only.
// Never place secrets, tokens, or user-specific sensitive records in this storage layer.
function readJsonFromStorage<T>(key: string): T | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : null;
  } catch {
    return null;
  }
}

function writeJsonToStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

function ensureArray<T>(value: T[] | undefined | null) {
  return Array.isArray(value) ? value : [];
}

// Source: https://www.gov.sg/contact-us/#emergency-contacts
// Protect updated clients even while an old service-worker or offline copy still exists.
function normalizeEmergencyNumbers(countryCode: string, data?: EmergencyNumbers): EmergencyNumbers {
  if (countryCode === "sg") {
    return {
      label: "Police",
      number: "999",
      additionalContacts: [{ label: "Ambulance and fire", number: "995" }],
      notes: []
    };
  }
  return {
    label: data?.label ?? "Emergency",
    number: data?.number ?? "",
    notes: ensureArray(data?.notes)
  };
}

function normalizeCountryBrief(brief: CountryBrief, countryCode: string): CountryBrief {
  return {
    ...brief,
    arrivalEssentials: ensureArray(brief.arrivalEssentials),
    airportToCity: {
      airportName: brief.airportToCity?.airportName ?? "",
      options: ensureArray(brief.airportToCity?.options)
    },
    entryRequirements: {
      passportValidity: brief.entryRequirements?.passportValidity ?? "",
      visaSummary: brief.entryRequirements?.visaSummary ?? "",
      arrivalCardOrDeclaration: brief.entryRequirements?.arrivalCardOrDeclaration ?? "",
      officialSourceNote: brief.entryRequirements?.officialSourceNote ?? "",
      officialLinks: ensureArray(brief.entryRequirements?.officialLinks),
      importantNotes: ensureArray(brief.entryRequirements?.importantNotes)
    },
    handyPhrases: ensureArray(brief.handyPhrases),
    businessEtiquette: {
      summary: brief.businessEtiquette?.summary ?? "",
      tips: ensureArray(brief.businessEtiquette?.tips)
    },
    foodAndPracticalities: {
      tapWater: brief.foodAndPracticalities?.tapWater ?? "",
      tipping: brief.foodAndPracticalities?.tipping ?? "",
      dietaryNotes: brief.foodAndPracticalities?.dietaryNotes ?? "",
      commonFoodTips: brief.foodAndPracticalities?.commonFoodTips ?? "",
      usefulPhrases: ensureArray(brief.foodAndPracticalities?.usefulPhrases)
    },
    moneyAndPayments: {
      currency: brief.moneyAndPayments?.currency ?? "",
      conversion: brief.moneyAndPayments?.conversion ?? "",
      cardAcceptance: brief.moneyAndPayments?.cardAcceptance ?? "",
      cashNotes: brief.moneyAndPayments?.cashNotes ?? "",
      tipping: brief.moneyAndPayments?.tipping ?? "",
      roughCostExamples: ensureArray(brief.moneyAndPayments?.roughCostExamples),
      roughCostContext: brief.moneyAndPayments?.roughCostContext
    },
    communications: {
      bestMobileNetwork: brief.communications?.bestMobileNetwork ?? "",
      networkWhy: brief.communications?.networkWhy ?? "",
      esimOptions: ensureArray(brief.communications?.esimOptions)
    },
    localTransportApps: ensureArray(brief.localTransportApps),
    emergencyNumbers: normalizeEmergencyNumbers(countryCode, brief.emergencyNumbers)
  };
}

async function fetchJsonWithCache<T>(url: string, cacheKey: string): Promise<CachedResult<T>> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(response.status === 404 ? "not-found" : "request-failed");
    }

    const data = (await response.json()) as T;
    let cachedAt: string | null = null;
    try {
      writeJsonToStorage(cacheKey, data);
      cachedAt = new Date().toISOString();
      writeJsonToStorage(`${cacheKey}.stored-at`, cachedAt);
    } catch { cachedAt = null; }

    return {
      data,
      source: "network",
      cachedAt
    };
  } catch (error) {
    const cached = readJsonFromStorage<T>(cacheKey);

    if (cached) {
      return {
        data: cached,
        source: "cache",
        cachedAt: readJsonFromStorage<string>(`${cacheKey}.stored-at`)
      };
    }

    throw error;
  }
}

export async function getCountries(): Promise<CachedResult<CountrySummary[]>> {
  const result = await fetchJsonWithCache<CountryIndexAsset[]>(COUNTRY_INDEX_URL, COUNTRY_INDEX_CACHE_KEY);

  return {
    data: result.data.map(({ file: _file, ...country }) => country),
    source: result.source,
    cachedAt: result.cachedAt
  };
}

export async function getCountryByCode(countryCode: string): Promise<CachedResult<CountryBrief>> {
  const normalizedCode = countryCode.trim().toLowerCase();

  if (!normalizedCode) {
    throw new Error("not-found");
  }

  const result = await fetchJsonWithCache<CountryBrief>(
    `/data/countries/${normalizedCode}.json`,
    `${COUNTRY_BRIEF_CACHE_PREFIX}.${normalizedCode}`,
  );

  return {
    data: normalizeCountryBrief(result.data, normalizedCode),
    source: result.source,
    cachedAt: result.cachedAt
  };
}
