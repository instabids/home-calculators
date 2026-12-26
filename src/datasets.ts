/**
 * Typed catalog of InstaBids CC BY 4.0 open-data hubs (JSON, CSV, MCP) and
 * all 38 public-record US housing, permit, weather, energy, and building-rule
 * datasets published across instabids.ai.
 *
 * Pure module: zero runtime dependencies, zero API keys, zero referral/ad/money code.
 */
import { SITE_ORIGIN } from "./catalog.js";

export const CATALOG_SNAPSHOT_DATE = "2026-12-26" as const;
export const DEFAULT_REFRESH_CADENCE_DAYS = 30 as const;

export const OPEN_DATA_LICENSE = {
  name: "CC BY 4.0",
  url: "https://creativecommons.org/licenses/by/4.0/",
} as const;

export const OPEN_DATA_ROOT_INDEX_URL = `${SITE_ORIGIN}/us/data-index.json` as const;
export const OPEN_DATA_MCP_CATALOG_URL = `${SITE_ORIGIN}/us/data/mcp.json` as const;
export const OPEN_DATA_CALCULATORS_INDEX_URL = `${SITE_ORIGIN}/us/calculators/index.json` as const;
export const OPEN_DATA_UPDATES_FEED_URL = `${SITE_ORIGIN}/us/updates.xml` as const;

export type OpenDataFormat = "json" | "csv" | "mcp" | "embed";

export interface OpenDataHubEntry {
  readonly refreshCadenceDays: number;
  readonly lastVerified: string;
  readonly sourceUrl: string;
  readonly slug: string;
  readonly name: string;
  readonly toolName: string;
  readonly description: string;
  readonly canonicalUrl: string;
  readonly formats: readonly OpenDataFormat[];
  readonly primaryFields: readonly string[];
  readonly license: typeof OPEN_DATA_LICENSE.name;
  readonly endpoints: {
    readonly json: string;
    readonly csv: string;
    readonly mcp?: string;
    readonly embed?: string;
  };
}

export const OPEN_DATA_HUBS: readonly OpenDataHubEntry[] = [
  {
    slug: "calculators",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/",
    name: "Home Project Material & Sizing Calculators",
    toolName: "get_home_project_calculators",
    description: "Catalog of 165 home-project material and sizing calculators with engineering standards, inputs, and embed URLs.",
    canonicalUrl: `${SITE_ORIGIN}/us/calculators`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "title", "category", "formula_summary", "inputs", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/calculators/data.json`,
      csv: `${SITE_ORIGIN}/us/calculators/data.csv`,
      mcp: `${SITE_ORIGIN}/us/calculators/mcp.json`,
    },
  },
  {
    slug: "lifespan",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.cpsc.gov/Recalls",
    name: "Home Component Lifespan & Replacement Calendar",
    toolName: "get_home_component_lifespans",
    description: "Normalized home component service-life ranges with study years, CPSC installed-system recalls, and source links.",
    canonicalUrl: `${SITE_ORIGIN}/us/lifespan`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["slug", "component", "expected_years_min", "expected_years_max", "study_year", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/lifespan/data.json`,
      csv: `${SITE_ORIGIN}/us/lifespan/data.csv`,
      mcp: `${SITE_ORIGIN}/us/lifespan/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/lifespan`,
    },
  },
  {
    slug: "cost",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.bls.gov/oes/",
    name: "Home Project Cost Guides",
    toolName: "get_home_project_cost_guides",
    description: "Home-project scope factors, BLS OEWS trade wage benchmarks, property-tax reassessment rules, and ACS housing stock.",
    canonicalUrl: `${SITE_ORIGIN}/us/cost`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "trade", "scope_factors", "benchmarks", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/cost/data.json`,
      csv: `${SITE_ORIGIN}/us/cost/data.csv`,
      mcp: `${SITE_ORIGIN}/us/cost/mcp.json`,
    },
  },
  {
    slug: "rebates",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/scep/home-energy-rebates-programs",
    name: "Home Upgrade Rebates Directory",
    toolName: "get_home_upgrade_rebates",
    description: "State energy office programs, EIA-861/OpenEI residential utility tariffs, and HUD AMI HEAR threshold tables.",
    canonicalUrl: `${SITE_ORIGIN}/us/rebates`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "program_name", "jurisdiction", "eligibility", "official_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/rebates/data.json`,
      csv: `${SITE_ORIGIN}/us/rebates/data.csv`,
      mcp: `${SITE_ORIGIN}/us/rebates/mcp.json`,
    },
  },
  {
    slug: "building-permits",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.census.gov/construction/bps/",
    name: "US Building Permits Directory",
    toolName: "get_us_building_permits_directory",
    description: "Municipal building-permit portals, Census BPS permit trends, Socrata/ArcGIS open-permit APIs, and code-violation aggregates.",
    canonicalUrl: `${SITE_ORIGIN}/us/building-permits`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["key", "city", "state", "county", "guide_url", "authority_name", "authority_url", "portal_url", "read_date"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/building-permits/data.json`,
      csv: `${SITE_ORIGIN}/us/building-permits/data.csv`,
      mcp: `${SITE_ORIGIN}/us/building-permits/mcp.json`,
    },
  },
  {
    slug: "check-a-contractor-license",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "State Contractor License Lookup Directory",
    toolName: "get_state_contractor_license_lookups",
    description: "Official state public-record contractor registry lookup portals with agency names, URLs, and read dates.",
    canonicalUrl: `${SITE_ORIGIN}/us/check-a-contractor-license`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["state", "trade", "agency_name", "lookup_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/check-a-contractor-license/data.json`,
      csv: `${SITE_ORIGIN}/us/check-a-contractor-license/data.csv`,
      mcp: `${SITE_ORIGIN}/us/check-a-contractor-license/mcp.json`,
    },
  },
  {
    slug: "home-job-readiness-grade",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "Home Job Readiness Grade",
    toolName: "get_home_job_readiness_grades",
    description: "Jurisdiction-level statutory transparency references with dated official lookup URLs.",
    canonicalUrl: `${SITE_ORIGIN}/us/home-job-readiness-grade`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["state_code", "state_name", "grade", "statutory_excerpts", "lookup_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/home-job-readiness-grade/data.json`,
      csv: `${SITE_ORIGIN}/us/home-job-readiness-grade/data.csv`,
      mcp: `${SITE_ORIGIN}/us/home-job-readiness-grade/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/home-job-readiness-grade`,
    },
  },
  {
    slug: "contractor-deposit-limits",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "Contractor Deposit Limits by State",
    toolName: "get_contractor_deposit_limits",
    description: "State statutory home-improvement deposit caps with verbatim statutory references and source read dates.",
    canonicalUrl: `${SITE_ORIGIN}/us/contractor-deposit-limits`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["state_code", "state_name", "deposit_limit", "statutory_excerpt", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/contractor-deposit-limits/data.json`,
      csv: `${SITE_ORIGIN}/us/contractor-deposit-limits/data.csv`,
      mcp: `${SITE_ORIGIN}/us/contractor-deposit-limits/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/deposit-limits`,
    },
  },
  {
    slug: "mechanics-lien",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://leg.colorado.gov/",
    name: "State Mechanics Lien Guides",
    toolName: "get_mechanics_lien_guides",
    description: "State mechanics-lien notice and release references with dated official statutory URLs.",
    canonicalUrl: `${SITE_ORIGIN}/us/mechanics-lien`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["state_code", "state_name", "notice_rules", "statutory_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/mechanics-lien/data.json`,
      csv: `${SITE_ORIGIN}/us/mechanics-lien/data.csv`,
      mcp: `${SITE_ORIGIN}/us/mechanics-lien/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/mechanics-lien`,
    },
  },
  {
    slug: "hiring-a-contractor-rules-by-state",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "Hiring a Contractor Rules by State",
    toolName: "get_hiring_contractor_rules_by_state",
    description: "State public-record agency directories, consumer offices, and written-contract statutory references.",
    canonicalUrl: `${SITE_ORIGIN}/us/hiring-a-contractor-rules-by-state`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["state_code", "state_name", "agency_url", "consumer_office", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/hiring-a-contractor-rules-by-state/data.json`,
      csv: `${SITE_ORIGIN}/us/hiring-a-contractor-rules-by-state/data.csv`,
      mcp: `${SITE_ORIGIN}/us/hiring-a-contractor-rules-by-state/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/hiring-a-contractor-rules-by-state`,
    },
  },
  {
    slug: "contractor-rules-by-state",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "Contractor Rules by State",
    toolName: "get_contractor_rules_by_state",
    description: "Structured state contractor public-record reference table with dated official source links.",
    canonicalUrl: `${SITE_ORIGIN}/us/contractor-rules-by-state`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["state_code", "state_name", "rules_summary", "official_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/contractor-rules-by-state/data.json`,
      csv: `${SITE_ORIGIN}/us/contractor-rules-by-state/data.csv`,
      mcp: `${SITE_ORIGIN}/us/contractor-rules-by-state/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/contractor-rules-by-state`,
    },
  },
  {
    slug: "homeowner-rights",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "Homeowner Rights Statutory Packs",
    toolName: "get_homeowner_rights_statutory_packs",
    description: "State statutory references covering right-to-cancel, home warranties, claim handling, and consumer offices.",
    canonicalUrl: `${SITE_ORIGIN}/us/homeowner-rights`,
    formats: ["json", "csv", "mcp", "embed"],
    primaryFields: ["state_code", "state_name", "right_topic", "statutory_excerpt", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/homeowner-rights/data.json`,
      csv: `${SITE_ORIGIN}/us/homeowner-rights/data.csv`,
      mcp: `${SITE_ORIGIN}/us/homeowner-rights/mcp.json`,
      embed: `${SITE_ORIGIN}/us/embed/homeowner-rights`,
    },
  },
  {
    slug: "compare",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/",
    name: "Home Improvement Comparisons",
    toolName: "get_home_improvement_comparisons",
    description: "Side-by-side home material and system comparisons bound to primary engineering and federal sources.",
    canonicalUrl: `${SITE_ORIGIN}/us/compare`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "option_a", "option_b", "factors", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/compare/data.json`,
      csv: `${SITE_ORIGIN}/us/compare/data.csv`,
      mcp: `${SITE_ORIGIN}/us/compare/mcp.json`,
    },
  },
  {
    slug: "worth-it",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/",
    name: "Home Upgrade Worth-It Guides",
    toolName: "get_home_upgrade_worth_it_guides",
    description: "Home upgrade lifecycle, durability, and tradeoff references cited to primary public sources.",
    canonicalUrl: `${SITE_ORIGIN}/us/worth-it`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "project", "lifespan_factors", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/worth-it/data.json`,
      csv: `${SITE_ORIGIN}/us/worth-it/data.csv`,
      mcp: `${SITE_ORIGIN}/us/worth-it/mcp.json`,
    },
  },
  {
    slug: "options",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/",
    name: "Home Project Options Guides",
    toolName: "get_home_project_options_guides",
    description: "Multi-option residential building material and system guides with primary-source citations.",
    canonicalUrl: `${SITE_ORIGIN}/us/options`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "topic", "options_count", "factors", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/options/data.json`,
      csv: `${SITE_ORIGIN}/us/options/data.csv`,
      mcp: `${SITE_ORIGIN}/us/options/mcp.json`,
    },
  },
  {
    slug: "repair-or-replace",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/",
    name: "Home System Repair or Replace Guides",
    toolName: "get_home_system_repair_or_replace",
    description: "Diagnostic repair-versus-replace tables for major residential systems with dated source links.",
    canonicalUrl: `${SITE_ORIGIN}/us/repair-or-replace`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["item", "noun", "intake_trade", "symptom", "diy_or_pro", "urgency", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/repair-or-replace/data.json`,
      csv: `${SITE_ORIGIN}/us/repair-or-replace/data.csv`,
      mcp: `${SITE_ORIGIN}/us/repair-or-replace/mcp.json`,
    },
  },
  {
    slug: "alternatives",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.ftc.gov/",
    name: "Contractor Quote Site Alternatives",
    toolName: "get_contractor_quote_site_alternatives",
    description: "Dated factual comparisons of public homeowner quote marketplaces and billing disclosures.",
    canonicalUrl: `${SITE_ORIGIN}/us/alternatives`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "competitor", "title", "comparisonRows", "citations", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/alternatives/data.json`,
      csv: `${SITE_ORIGIN}/us/alternatives/data.csv`,
      mcp: `${SITE_ORIGIN}/us/alternatives/mcp.json`,
    },
  },
  {
    slug: "hire",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/state-consumer",
    name: "Contractor Hiring Guides",
    toolName: "get_contractor_hiring_guides",
    description: "Trade and city contractor hiring scope checklists, permit links, and state public-record lookups.",
    canonicalUrl: `${SITE_ORIGIN}/hire`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["kind", "trade", "state_code", "city_slug", "path", "url", "title", "data_json_url", "data_csv_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/hire/data.json`,
      csv: `${SITE_ORIGIN}/hire/data.csv`,
      mcp: `${SITE_ORIGIN}/hire/mcp.json`,
    },
  },
  {
    slug: "local-energy-data",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.eia.gov/electricity/data/eia861/",
    name: "Local Energy Data by ZIP Code",
    toolName: "get_local_energy_data_by_zip",
    description: "ZIP-level EIA-861 electric utility records, OpenEI residential tariff counts, and DOE/PNNL income areas.",
    canonicalUrl: `${SITE_ORIGIN}/us/local-energy-data`,
    formats: ["json", "csv"],
    primaryFields: ["state", "zip", "eia_utility_name", "openei_tariff_count", "doe_pnnl_income_area", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/local-energy-data/data.json`,
      csv: `${SITE_ORIGIN}/us/local-energy-data/data.csv`,
    },
  },
  {
    slug: "glossary",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energycodes.gov/",
    name: "Home-Job Glossary",
    toolName: "get_home_job_glossary",
    description: "Primary-source home-construction and building-code terminology directory with dated citations.",
    canonicalUrl: `${SITE_ORIGIN}/us/glossary`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "term", "definition", "source_url", "read_date", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/glossary/data.json`,
      csv: `${SITE_ORIGIN}/us/glossary/data.csv`,
      mcp: `${SITE_ORIGIN}/us/glossary/mcp.json`,
    },
  },
  {
    slug: "property-managers",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.hud.gov/program_offices/public_indian_housing/reac/nspire",
    name: "Property Manager Maintenance & Compliance Guides",
    toolName: "get_property_manager_guides",
    description: "IECC 8-climate-zone seasonal maintenance matrices, HUD NSPIRE standards, and multifamily building compliance references.",
    canonicalUrl: `${SITE_ORIGIN}/us/property-managers`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["slug", "climate_zone", "season", "task", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/property-managers/data.json`,
      csv: `${SITE_ORIGIN}/us/property-managers/data.csv`,
      mcp: `${SITE_ORIGIN}/us/property-managers/mcp.json`,
    },
  },
  {
    slug: "insurance-mitigation",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.insurance.ca.gov/",
    name: "State Insurance Mitigation, Claim Deadlines & Wildfire Hardening Hub",
    toolName: "get_insurance_mitigation_rules",
    description: "State DOI wind-mitigation rules, claim-handling deadlines, Wildfire Zone-0 hardening measures, and NOAA/OpenFEMA storm activity.",
    canonicalUrl: `${SITE_ORIGIN}/us/insurance-mitigation`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["state_code", "statute_or_rule", "mitigation_scope", "doi_url", "storm_declarations", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/insurance-mitigation/data.json`,
      csv: `${SITE_ORIGIN}/us/insurance-mitigation/data.csv`,
      mcp: `${SITE_ORIGIN}/us/insurance-mitigation/mcp.json`,
    },
  },
  {
    slug: "escrow-home-repair-bids",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.hud.gov/program_offices/housing/sfh/handbook_4000-1",
    name: "Escrow & Inspection Defect Multi-Bid Hub",
    toolName: "get_escrow_inspection_repair_rules",
    description: "HUD 4000.1 / VA MPR inspection defect criteria, point-of-sale sewer/septic transfer rules, and state lead/radon/pool rules.",
    canonicalUrl: `${SITE_ORIGIN}/us/escrow-home-repair-bids`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["defect_id", "standard", "trade_slug", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/escrow-home-repair-bids/data.json`,
      csv: `${SITE_ORIGIN}/us/escrow-home-repair-bids/data.csv`,
      mcp: `${SITE_ORIGIN}/us/escrow-home-repair-bids/mcp.json`,
    },
  },
  {
    slug: "2027-hvac-water-heater-compliance-stack",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/climate-hfcs-reduction",
    name: "Federal EPA/DOE Appliance Compliance & Utility Stack",
    toolName: "get_hvac_water_heater_compliance_stack",
    description: "Federal Register EPA AIM Act & DOE appliance rules paired with state EIA-861 utility rates, HUD AMI thresholds, and CPSC recalls.",
    canonicalUrl: `${SITE_ORIGIN}/us/2027-hvac-water-heater-compliance-stack`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["fr_document", "agency", "cfr_citation", "effective_date", "state_code", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/2027-hvac-water-heater-compliance-stack/data.json`,
      csv: `${SITE_ORIGIN}/us/2027-hvac-water-heater-compliance-stack/data.csv`,
      mcp: `${SITE_ORIGIN}/us/2027-hvac-water-heater-compliance-stack/mcp.json`,
    },
  },
  {
    slug: "home-health-radon-lead-hoa-rules",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/radon/epa-map-radon-zones",
    name: "Home Health, EPA Radon/Lead & State HOA Rules Hub",
    toolName: "get_home_health_radon_lead_hoa_rules",
    description: "EPA county radon zones, EPA SDWIS/LCRI lead-pipe thresholds, state HOA reserve/cure/solar-access statutes, and metro permit activity.",
    canonicalUrl: `${SITE_ORIGIN}/us/home-health-radon-lead-hoa-rules`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["state_code", "radon_zones", "cws_count", "hoa_statute", "source_url", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/home-health-radon-lead-hoa-rules/data.json`,
      csv: `${SITE_ORIGIN}/us/home-health-radon-lead-hoa-rules/data.csv`,
      mcp: `${SITE_ORIGIN}/us/home-health-radon-lead-hoa-rules/mcp.json`,
    },
  },
  {
    slug: "urgent-home-repair-protection",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://api.weather.gov/",
    name: "Urgent Home Repair & Active NWS Weather Alerts Hub",
    toolName: "get_urgent_home_repair_weather_alerts",
    description: "NWS active weather-alert hazard routing paired with NOAA/OpenFEMA storm history and CPSC home-system safety recalls.",
    canonicalUrl: `${SITE_ORIGIN}/us/urgent-home-repair-protection`,
    formats: ["json", "csv", "mcp"],
    primaryFields: ["hazard_family", "state_code", "active_alerts", "storm_events", "trade_slug", "canonical_url"],
    license: "CC BY 4.0",
    endpoints: {
      json: `${SITE_ORIGIN}/us/urgent-home-repair-protection/data.json`,
      csv: `${SITE_ORIGIN}/us/urgent-home-repair-protection/data.csv`,
      mcp: `${SITE_ORIGIN}/us/urgent-home-repair-protection/mcp.json`,
    },
  },
];

export interface PublicDatasetEntry {
  readonly refreshCadenceDays: number;
  readonly lastVerified: string;
  readonly sourceUrl: string;
  readonly id: string;
  readonly name: string;
  readonly domain: string;
  readonly sourceAuthority: string;
  readonly trades: readonly string[];
  readonly hubSlug: string;
  readonly schemaFields: readonly string[];
  readonly license: typeof OPEN_DATA_LICENSE.name;
  readonly endpoints: {
    readonly json: string;
    readonly csv: string;
    readonly mcp?: string;
  };
}

const HUB_BY_SLUG = new Map<string, OpenDataHubEntry>(OPEN_DATA_HUBS.map((h) => [h.slug, h]));

function hubEndpoints(hubSlug: string): PublicDatasetEntry["endpoints"] {
  const hub = HUB_BY_SLUG.get(hubSlug);
  if (!hub) {
    return {
      json: `${SITE_ORIGIN}/us/${hubSlug}/data.json`,
      csv: `${SITE_ORIGIN}/us/${hubSlug}/data.csv`,
    };
  }
  return {
    json: hub.endpoints.json,
    csv: hub.endpoints.csv,
    ...(hub.endpoints.mcp ? { mcp: hub.endpoints.mcp } : {}),
  };
}

/**
 * All 38 CC BY 4.0 public-record federal, state, and municipal source datasets
 * integrated across InstaBids open-data hubs (non-held US jurisdictions).
 */
export const PUBLIC_DATASETS: readonly PublicDatasetEntry[] = [
  {
    id: "insurance-mitigation-rules",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.insurance.ca.gov/",
    name: "State Insurance Wind-Mitigation & Roof-Age Rules",
    domain: "Insurance & Storm Hardening",
    sourceAuthority: "State Departments of Insurance (.gov)",
    trades: ["roofing", "impact-windows", "garage-door", "electrical-panel", "repipe"],
    hubSlug: "insurance-mitigation",
    schemaFields: ["state_code", "statute_citation", "roof_age_rule", "wind_mitigation_program", "doi_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("insurance-mitigation"),
  },
  {
    id: "hud-4000-1-va-mpr",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.hud.gov/program_offices/housing/sfh/handbook_4000-1",
    name: "FHA HUD Handbook 4000.1 & VA Minimum Property Requirements",
    domain: "Escrow & Home Inspection",
    sourceAuthority: "U.S. Department of Housing and Urban Development / VA",
    trades: ["roofing", "exterior-painting", "electrical", "septic", "well-testing", "foundation-repair"],
    hubSlug: "escrow-home-repair-bids",
    schemaFields: ["defect_code", "agency", "standard_citation", "remediation_trade", "source_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("escrow-home-repair-bids"),
  },
  {
    id: "cpsc-home-system-recalls",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.cpsc.gov/Recalls",
    name: "CPSC Installed Home-System Recalls",
    domain: "Equipment Safety",
    sourceAuthority: "U.S. Consumer Product Safety Commission (cpsc.gov)",
    trades: ["hvac", "water-heater", "electrical-panel", "generator", "dehumidifier"],
    hubSlug: "lifespan",
    schemaFields: ["recall_number", "system_category", "recall_date", "hazard_summary", "cpsc_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("lifespan"),
  },
  {
    id: "epa-aim-r454b-seer2",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/climate-hfcs-reduction",
    name: "EPA AIM Act A2L Refrigerant & DOE SEER2 HVAC Standards",
    domain: "Appliance & HVAC Compliance",
    sourceAuthority: "U.S. EPA & U.S. Department of Energy",
    trades: ["hvac", "ac-replacement", "heat-pump", "furnace"],
    hubSlug: "2027-hvac-water-heater-compliance-stack",
    schemaFields: ["cfr_citation", "fr_document", "effective_date", "equipment_class", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("2027-hvac-water-heater-compliance-stack"),
  },
  {
    id: "municipal-permit-activity",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.nyc.gov/site/buildings/index.page",
    name: "Municipal Open-Permit Activity & Turnaround Pack",
    domain: "Building Permits",
    sourceAuthority: "Municipal Socrata & Open-Data Portals",
    trades: ["roofing", "hvac", "electrical", "plumbing", "remodeling", "adu", "deck", "solar"],
    hubSlug: "building-permits",
    schemaFields: ["metro", "state_code", "permit_count", "median_turnaround_days", "portal_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("building-permits"),
  },
  {
    id: "open-permit-endpoints-atlas",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.nyc.gov/site/buildings/index.page",
    name: "Municipal Socrata, ArcGIS & CKAN Open Permit Endpoint Directory",
    domain: "Building Permits",
    sourceAuthority: "Municipal Open-Data Portals (.gov)",
    trades: ["building-permits", "general-contractor", "roofing", "hvac", "electrical", "plumbing"],
    hubSlug: "building-permits",
    schemaFields: ["city", "state_code", "platform", "endpoint_url", "record_count"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("building-permits"),
  },
  {
    id: "census-bps-county-permits",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.census.gov/construction/bps/",
    name: "U.S. Census Building Permits Survey (BPS) County Trends",
    domain: "Building Permits",
    sourceAuthority: "U.S. Census Bureau",
    trades: ["new-construction", "adu", "general-contractor", "framing", "concrete"],
    hubSlug: "building-permits",
    schemaFields: ["state_code", "county_fips", "single_family_units", "total_units", "survey_year"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("building-permits"),
  },
  {
    id: "multifamily-structural-compliance",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/local-governments",
    name: "Multifamily Structural, Backflow & Fire-Safety Inspection Rules",
    domain: "Property Management",
    sourceAuthority: "State Legislatures & NFPA/Municipal Portals",
    trades: ["commercial-hvac", "commercial-roofing", "backflow-testing", "fire-sprinkler", "balcony-structural"],
    hubSlug: "property-managers",
    schemaFields: ["jurisdiction", "statute_or_code", "inspection_interval", "building_scope", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("property-managers"),
  },
  {
    id: "iecc-climate-maintenance-matrix",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energycodes.gov/",
    name: "IECC 8-Climate-Zone Seasonal Home Maintenance Matrix",
    domain: "Preventive Maintenance",
    sourceAuthority: "U.S. DOE / PNNL / EPA / Ready.gov / IBHS",
    trades: ["hvac-repair", "roof-leak-repair", "foundation-repair", "plumbing", "electrical"],
    hubSlug: "property-managers",
    schemaFields: ["iecc_zone", "season", "system", "maintenance_task", "source_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("property-managers"),
  },
  {
    id: "epa-county-radon-zones",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/radon/epa-map-radon-zones",
    name: "EPA County Radon Zones & 4.0 pCi/L Action Thresholds",
    domain: "Home Environmental Health",
    sourceAuthority: "U.S. Environmental Protection Agency (epa.gov)",
    trades: ["radon-mitigation", "foundation-waterproofing", "home-inspection"],
    hubSlug: "home-health-radon-lead-hoa-rules",
    schemaFields: ["state_code", "county_count", "zone_1_count", "zone_2_count", "action_level_pci_l"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("home-health-radon-lead-hoa-rules"),
  },
  {
    id: "municipal-sewer-lateral-title5",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.mass.gov/septic-systems-title-5",
    name: "Point-of-Sale Sewer-Lateral & Septic Transfer Ordinances",
    domain: "Escrow & Home Inspection",
    sourceAuthority: "Municipal Public Works & State Environmental Agencies",
    trades: ["sewer-line-replacement", "septic-inspection", "septic-replacement", "plumber"],
    hubSlug: "escrow-home-repair-bids",
    schemaFields: ["jurisdiction", "ordinance_name", "trigger_event", "agency_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("escrow-home-repair-bids"),
  },
  {
    id: "fema-nri-county-hazards",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://hazards.fema.gov/nri/",
    name: "FEMA National Risk Index (NRI) County Hazard Profiles",
    domain: "Weather & Hazards",
    sourceAuthority: "FEMA (hazards.fema.gov)",
    trades: ["emergency-roof-repair", "water-damage-restoration", "tree-removal", "siding-repair", "window-replacement"],
    hubSlug: "urgent-home-repair-protection",
    schemaFields: ["state_code", "county_fips", "hazard_type", "risk_rating", "source_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("urgent-home-repair-protection"),
  },
  {
    id: "noaa-spc-openfema-storm-surge",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.spc.noaa.gov/",
    name: "NOAA SPC Storm Reports & OpenFEMA Disaster Declarations",
    domain: "Weather & Hazards",
    sourceAuthority: "NOAA Storm Prediction Center & OpenFEMA v2",
    trades: ["emergency-roof-repair", "hail-damage-roofing", "water-damage-restoration", "tree-removal"],
    hubSlug: "insurance-mitigation",
    schemaFields: ["state_code", "fiscal_years", "disaster_declarations", "hail_wind_events", "api_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("insurance-mitigation"),
  },
  {
    id: "epa-sdwis-lcri-lead-pipes",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/ground-water-and-drinking-water/lead-and-copper-rule-improvements",
    name: "EPA SDWIS Community Water Systems & LCRI Lead-Line Rule",
    domain: "Home Environmental Health",
    sourceAuthority: "U.S. EPA Envirofacts SDWIS & Federal Register",
    trades: ["plumber", "water-main-replacement", "water-filtration"],
    hubSlug: "home-health-radon-lead-hoa-rules",
    schemaFields: ["state_code", "cws_count", "action_level_ppb", "compliance_date", "cfr_citation"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("home-health-radon-lead-hoa-rules"),
  },
  {
    id: "eia861-zip-utilities",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.eia.gov/electricity/data/eia861/",
    name: "EIA-861 ZIP-Code Electric Utility Service Directory",
    domain: "Energy & Utilities",
    sourceAuthority: "U.S. Energy Information Administration (eia.gov)",
    trades: ["solar", "heat-pump", "ev-charger", "electrical-panel"],
    hubSlug: "local-energy-data",
    schemaFields: ["state_code", "zip_code", "utility_name", "utility_count", "avg_residential_cents_kwh"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("local-energy-data"),
  },
  {
    id: "openei-urdb-residential-tariffs",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.nrel.gov/",
    name: "OpenEI URDB Residential Electric Tariff Directory",
    domain: "Energy & Utilities",
    sourceAuthority: "NREL OpenEI Utility Rate Database",
    trades: ["solar", "battery-storage", "ev-charger", "heat-pump"],
    hubSlug: "rebates",
    schemaFields: ["state_code", "utility_count", "matched_tariffs", "tou_available", "source_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("rebates"),
  },
  {
    id: "hud-county-ami-hear-thresholds",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.huduser.gov/portal/datasets/il.html",
    name: "HUD County Area Median Income (80% & 150% AMI) HEAR Thresholds",
    domain: "Rebates & Energy",
    sourceAuthority: "U.S. Department of Housing and Urban Development (huduser.gov)",
    trades: ["heat-pump", "heat-pump-water-heater", "insulation", "electrical-panel"],
    hubSlug: "rebates",
    schemaFields: ["state_code", "county_count", "ami_80_median", "ami_150_median", "fiscal_year"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("rebates"),
  },
  {
    id: "wildfire-zone0-ibhs-hardening",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.ready.gov/wildfires",
    name: "Wildfire Zone-0 (0-5 ft) & IBHS Exterior Hardening Measures",
    domain: "Insurance & Storm Hardening",
    sourceAuthority: "USDA Forest Service, CAL FIRE, Ready.gov & IBHS",
    trades: ["roofing", "tree-service", "fencing", "siding"],
    hubSlug: "insurance-mitigation",
    schemaFields: ["state_code", "measure", "zone_distance_ft", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("insurance-mitigation"),
  },
  {
    id: "socrata-municipal-code-violations",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.nyc.gov/site/buildings/index.page",
    name: "Aggregate Municipal Building & Property Code-Violation Activity",
    domain: "Building Permits",
    sourceAuthority: "Municipal Socrata Open-Data Portals (Aggregate Counts)",
    trades: ["general-contractor", "roofing", "plumbing", "electrical", "hvac"],
    hubSlug: "building-permits",
    schemaFields: ["metro", "agency", "category", "violation_count", "portal_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("building-permits"),
  },
  {
    id: "fema-nfhl-nfip-flood-vents",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.fema.gov/flood-maps/national-flood-hazard-layer",
    name: "FEMA NFHL Flood Zones & Residential Flood-Vent Standards",
    domain: "Weather & Hazards",
    sourceAuthority: "FEMA National Flood Insurance Program",
    trades: ["foundation-waterproofing", "crawl-space-encapsulation", "sump-pump", "drainage"],
    hubSlug: "urgent-home-repair-protection",
    schemaFields: ["flood_zone", "vent_requirement", "elevation_guidance", "fema_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("urgent-home-repair-protection"),
  },
  {
    id: "state-pool-barrier-septic-well",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.mass.gov/septic-systems-title-5",
    name: "State Pool-Barrier, Septic & Private-Well Transfer Rules",
    domain: "Escrow & Home Inspection",
    sourceAuthority: "State Building & Health Agencies (.gov)",
    trades: ["fencing", "pool-service", "septic-service", "well-pump"],
    hubSlug: "escrow-home-repair-bids",
    schemaFields: ["state_code", "pool_barrier_code", "septic_rule", "well_testing_rule", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("escrow-home-repair-bids"),
  },
  {
    id: "doe-bps-building-performance",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/eere/buildings/building-performance-standards",
    name: "DOE Building Performance Standards & Municipal Decarbonization Rules",
    domain: "Property Management",
    sourceAuthority: "U.S. Department of Energy & Municipal Sustainability Offices",
    trades: ["commercial-hvac", "boiler", "insulation", "windows"],
    hubSlug: "property-managers",
    schemaFields: ["jurisdiction", "standard_name", "building_size_sqft", "compliance_milestone", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("property-managers"),
  },
  {
    id: "state-hoa-right-to-upgrade",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://leg.colorado.gov/",
    name: "State HOA Solar, EV-Charger & Roof-Access Statutes",
    domain: "Home Environmental Health",
    sourceAuthority: "State Legislative Codes (.gov)",
    trades: ["solar", "electrician", "roofing"],
    hubSlug: "home-health-radon-lead-hoa-rules",
    schemaFields: ["state_code", "statute_citation", "covered_upgrade", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("home-health-radon-lead-hoa-rules"),
  },
  {
    id: "state-lead-asbestos-radon-mold",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/",
    name: "State Lead, Asbestos, Radon & Mold Remodeling Disclosure Rules",
    domain: "Escrow & Home Inspection",
    sourceAuthority: "U.S. EPA & State Environmental Health Agencies",
    trades: ["lead-abatement", "asbestos-removal", "radon-mitigation", "mold-remediation"],
    hubSlug: "escrow-home-repair-bids",
    schemaFields: ["state_code", "hazard", "threshold_year", "agency_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("escrow-home-repair-bids"),
  },
  {
    id: "census-acs-pre1978-plumbing-stock",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.census.gov/programs-surveys/acs",
    name: "U.S. Census ACS Pre-1978 Housing Stock & Plumbing/Kitchen Facilities",
    domain: "Housing Stock & Cost Context",
    sourceAuthority: "U.S. Census Bureau American Community Survey",
    trades: ["repipe", "lead-abatement", "kitchen-remodel", "bathroom-remodel"],
    hubSlug: "cost",
    schemaFields: ["state_code", "total_housing_units", "pre_1979_share", "plumbing_deficit_count", "survey_year"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("cost"),
  },
  {
    id: "state-remodel-property-tax-reassessment",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.boe.ca.gov/proptaxes/proptax.htm",
    name: "State Remodel Property-Tax Reassessment Rules",
    domain: "Housing Stock & Cost Context",
    sourceAuthority: "State Revenue & County Assessor Agencies (.gov)",
    trades: ["general-contractor", "adu", "kitchen-remodel", "roofing", "solar"],
    hubSlug: "cost",
    schemaFields: ["state_code", "reassessment_trigger", "solar_exclusion_note", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("cost"),
  },
  {
    id: "state-lead-asbestos-remodel-hazmat",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.epa.gov/lead/renovation-repair-and-painting-program",
    name: "State Remodeling Hazmat & Pre-1978 Renovation Rules",
    domain: "Housing Stock & Cost Context",
    sourceAuthority: "U.S. EPA RRP & State Environmental Agencies",
    trades: ["asbestos-removal", "lead-abatement", "demolition", "window-replacement"],
    hubSlug: "cost",
    schemaFields: ["state_code", "rrp_authority", "asbestos_notice_rule", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("cost"),
  },
  {
    id: "bls-oews-metro-trade-wages",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.bls.gov/oes/",
    name: "BLS OEWS Metro & State Construction Trade Wage Benchmarks",
    domain: "Labor & Cost Benchmarks",
    sourceAuthority: "U.S. Bureau of Labor Statistics (bls.gov)",
    trades: ["plumbing", "electrical", "hvac", "roofing", "carpentry", "painting"],
    hubSlug: "cost",
    schemaFields: ["area_code", "soc_code", "occupation", "hourly_median", "survey_year"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("cost"),
  },
  {
    id: "state-energy-office-hear-homes",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.energy.gov/scep/home-energy-rebates-programs",
    name: "State Energy Office HEAR & HOMES Rebate Program Pack",
    domain: "Rebates & Energy",
    sourceAuthority: "State Energy Offices & U.S. DOE",
    trades: ["heat-pump", "insulation", "heat-pump-water-heater", "electrical-panel", "windows"],
    hubSlug: "rebates",
    schemaFields: ["state_code", "program_status", "agency_name", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("rebates"),
  },
  {
    id: "usgs-earthquake-seismic-retrofit",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://earthquake.usgs.gov/",
    name: "USGS Earthquake Hazards & Seismic Retrofit Program References",
    domain: "Weather & Hazards",
    sourceAuthority: "U.S. Geological Survey (earthquake.usgs.gov)",
    trades: ["seismic-retrofitting", "foundation-repair", "chimney-repair"],
    hubSlug: "urgent-home-repair-protection",
    schemaFields: ["region", "hazard_band", "retrofit_measure", "usgs_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("urgent-home-repair-protection"),
  },
  {
    id: "municipal-retroactive-as-built-permits",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.usa.gov/local-governments",
    name: "10-Metro Municipal Retroactive & As-Built Permit Portals",
    domain: "Building Permits",
    sourceAuthority: "Municipal Building Departments (.gov)",
    trades: ["general-contractor", "structural-engineer", "electrical", "plumbing", "adu"],
    hubSlug: "building-permits",
    schemaFields: ["metro", "state_code", "agency_name", "process_label", "portal_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("building-permits"),
  },
  {
    id: "state-home-warranty-statutes",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.insurance.ca.gov/",
    name: "State Residential Service-Contract & Home-Warranty Rules",
    domain: "Homeowner Rights",
    sourceAuthority: "State Departments of Insurance & Consumer Agencies (.gov)",
    trades: ["hvac", "water-heater", "plumbing", "appliance-repair", "electrical"],
    hubSlug: "homeowner-rights",
    schemaFields: ["state_code", "statute_citation", "regulator_name", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("homeowner-rights"),
  },
  {
    id: "state-doi-claim-handling-deadlines",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.insurance.ca.gov/",
    name: "State DOI Insurance Claim-Handling & Appraisal Deadlines",
    domain: "Insurance & Storm Hardening",
    sourceAuthority: "State Departments of Insurance (.gov)",
    trades: ["roofing", "water-damage-restoration", "tree-service", "fencing", "siding"],
    hubSlug: "insurance-mitigation",
    schemaFields: ["state_code", "statute_citation", "acknowledgment_days", "decision_days", "doi_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("insurance-mitigation"),
  },
  {
    id: "state-hoa-cure-and-privacy-rules",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.ftc.gov/",
    name: "State HOA Violation Cure Timelines & Consumer Privacy References",
    domain: "Homeowner Rights",
    sourceAuthority: "State Legislatures & FTC/FCC Public Rules",
    trades: ["exterior-painting", "fencing", "lawn-care", "roofing", "driveway-paving"],
    hubSlug: "home-health-radon-lead-hoa-rules",
    schemaFields: ["state_code", "statute_citation", "notice_and_cure_rule", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("home-health-radon-lead-hoa-rules"),
  },
  {
    id: "hud-nspire-deficiency-standards",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.hud.gov/program_offices/public_indian_housing/reac/nspire",
    name: "HUD NSPIRE Physical Inspection Deficiency Standards",
    domain: "Property Management",
    sourceAuthority: "U.S. Department of Housing and Urban Development (hud.gov)",
    trades: ["plumbing", "electrical", "hvac", "roofing", "mold-remediation", "water-heater"],
    hubSlug: "property-managers",
    schemaFields: ["deficiency_standard", "severity_tier", "cure_timeline", "hud_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("property-managers"),
  },
  {
    id: "state-hoa-reserve-study-bid-laws",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://leg.colorado.gov/",
    name: "State HOA & Condo Reserve-Study & Competitive-Bid Statutes",
    domain: "Property Management",
    sourceAuthority: "State Legislative Codes (.gov)",
    trades: ["commercial-roofing", "exterior-painting", "asphalt-paving", "balcony-structural", "pool-resurfacing"],
    hubSlug: "home-health-radon-lead-hoa-rules",
    schemaFields: ["state_code", "statute_citation", "reserve_cycle", "bid_threshold_rule", "official_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("home-health-radon-lead-hoa-rules"),
  },
  {
    id: "federal-register-epa-doe-cliffs",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://www.federalregister.gov/",
    name: "Federal Register EPA & DOE Residential Appliance Final Rules",
    domain: "Appliance & HVAC Compliance",
    sourceAuthority: "Federal Register (federalregister.gov)",
    trades: ["hvac", "water-heater", "furnace", "heat-pump", "plumber", "electrician"],
    hubSlug: "2027-hvac-water-heater-compliance-stack",
    schemaFields: ["document_number", "agency", "cfr_parts", "effective_date", "fr_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("2027-hvac-water-heater-compliance-stack"),
  },
  {
    id: "nws-active-weather-alerts",
    refreshCadenceDays: DEFAULT_REFRESH_CADENCE_DAYS,
    lastVerified: CATALOG_SNAPSHOT_DATE,
    sourceUrl: "https://api.weather.gov/",
    name: "National Weather Service Active Severe Weather Alert Routing",
    domain: "Weather & Hazards",
    sourceAuthority: "National Weather Service (api.weather.gov)",
    trades: ["emergency-roof-repair", "emergency-plumber", "hvac", "basement-waterproofing", "tree-service", "generator"],
    hubSlug: "urgent-home-repair-protection",
    schemaFields: ["hazard_family", "nws_event_types", "state_code", "active_alert_count", "api_url"],
    license: "CC BY 4.0",
    endpoints: hubEndpoints("urgent-home-repair-protection"),
  },
];

const PUBLIC_DATASET_BY_ID = new Map<string, PublicDatasetEntry>(PUBLIC_DATASETS.map((d) => [d.id, d]));

export function getOpenDataHub(slug: string): OpenDataHubEntry | undefined {
  return HUB_BY_SLUG.get(slug.trim().toLowerCase());
}

export function getPublicDataset(id: string): PublicDatasetEntry | undefined {
  return PUBLIC_DATASET_BY_ID.get(id.trim().toLowerCase());
}

export interface ListPublicDatasetsFilter {
  readonly domain?: string;
  readonly trade?: string;
  readonly hubSlug?: string;
}

export function listPublicDatasets(filter?: ListPublicDatasetsFilter): readonly PublicDatasetEntry[] {
  if (!filter) return PUBLIC_DATASETS;
  const dom = filter.domain?.trim().toLowerCase();
  const trade = filter.trade?.trim().toLowerCase();
  const hub = filter.hubSlug?.trim().toLowerCase();
  return PUBLIC_DATASETS.filter((d) => {
    if (dom && !d.domain.toLowerCase().includes(dom)) return false;
    if (trade && !d.trades.some((t) => t.toLowerCase().includes(trade))) return false;
    if (hub && d.hubSlug !== hub) return false;
    return true;
  });
}

export type FetchLike = (input: string, init?: { headers?: Record<string, string> }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

/**
 * Fetch a CC BY 4.0 InstaBids open-data JSON endpoint by hub slug, dataset ID, or full HTTPS URL.
 * Zero API keys required; fails closed on non-instabids.ai URLs or non-2xx responses.
 */
export async function fetchDatasetJson<T = unknown>(
  slugOrUrl: string,
  fetchImpl?: FetchLike,
): Promise<T> {
  const raw = slugOrUrl.trim();
  let url: string;
  if (/^https:\/\//i.test(raw)) {
    const parsed = new URL(raw);
    if (parsed.origin !== SITE_ORIGIN) {
      throw new Error(`fetchDatasetJson only permits ${SITE_ORIGIN} HTTPS URLs (got ${parsed.origin})`);
    }
    url = parsed.href;
  } else {
    const hub = getOpenDataHub(raw);
    const dataset = hub ? undefined : getPublicDataset(raw);
    if (hub) {
      url = hub.endpoints.json;
    } else if (dataset) {
      url = dataset.endpoints.json;
    } else if (raw === "index" || raw === "data-index") {
      url = OPEN_DATA_ROOT_INDEX_URL;
    } else {
      throw new Error(`Unknown InstaBids dataset or hub slug: ${JSON.stringify(slugOrUrl)}`);
    }
  }

  const fn: FetchLike | undefined = fetchImpl ?? (globalThis.fetch as unknown as FetchLike | undefined);
  if (!fn) {
    throw new Error("No fetch implementation available; pass fetchImpl or run on Node 18+ / browser.");
  }

  const response = await fn(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error(`InstaBids open-data request failed (${response.status}) for ${url}`);
  }
  return (await response.json()) as T;
}
