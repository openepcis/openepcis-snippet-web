// Newest release of each version, as written in the GS1 links. Add a new version at the end
const RELEASES = {
  "2.0": "2.0.1",
  "2.1": "2.1.0",
};

export type EpcisVersion = keyof typeof RELEASES;

// All versions, oldest first
export const EPCIS_VERSIONS = Object.keys(RELEASES) as EpcisVersion[];

// The live version. Change it to "2.1" once GS1 has released EPCIS 2.1
export const DEFAULT_EPCIS_VERSION: EpcisVersion = "2.0";

// True for the version "since" and every later one
export const isSince = (version: EpcisVersion, since: EpcisVersion): boolean =>
  EPCIS_VERSIONS.indexOf(version) >= EPCIS_VERSIONS.indexOf(since);

// True when the version has the value or field: from "since" on, before "removedIn"
export const isInVersion = (
  { since, removedIn }: { since?: EpcisVersion; removedIn?: EpcisVersion },
  version: EpcisVersion,
): boolean =>
  (!since || isSince(version, since)) &&
  !(removedIn && isSince(version, removedIn));

// GS1 link of the live version has no number, every other version has one
const gs1Url = (version: EpcisVersion, file: string): string => {
  const folder =
    version === DEFAULT_EPCIS_VERSION ? "" : `${RELEASES[version]}/`;
  return `https://ref.gs1.org/standards/epcis/${folder}${file}`;
};

export const epcisSchemaUrl = (version: EpcisVersion): string =>
  gs1Url(version, "epcis-json-schema.json");

export const epcisContextUrl = (version: EpcisVersion): string =>
  gs1Url(version, "epcis-context.jsonld");
