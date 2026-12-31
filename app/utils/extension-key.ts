import { isSince, type EpcisVersion } from "~/data/epcis-version";
import type { ExtensionConfig, ExtensionElement } from "~/types/profile";

// Full name of every extension element by its id, for example "gs1:productName".
// EPCIS 2.0 needs the prefix on every name. From 2.1 on, masterDataAvailableFor
// directly in the event has no prefix, and neither have the gs1 names inside it.
export function extensionNames(
  config: ExtensionConfig,
  fieldId: string,
  version: EpcisVersion,
): Record<string, string> {
  const names: Record<string, string> = {};
  const isBareVersion = isSince(version, "2.1");

  const addNames = (
    elements: ExtensionElement[],
    isInEvent: boolean,
    isInMasterData: boolean,
  ) => {
    for (const element of elements) {
      const ns = config.namespaces.find((n) => n.id === element.namespaceId);
      const prefix = ns?.prefix || "ext";
      const isMasterData =
        prefix === "gs1" && element.localName === "masterDataAvailableFor";
      const isBare = isInMasterData
        ? prefix === "gs1" && (isBareVersion || config.bareMasterDataNames)
        : isMasterData && isInEvent && isBareVersion;

      names[element.id] = isBare
        ? element.localName
        : `${prefix}:${element.localName}`;

      const children = [
        ...(element.nestedElements || []),
        ...(element.arrayItemElements || []),
      ];
      addNames(children, false, isInMasterData || isMasterData);
    }
  };
  addNames(config.elements, fieldId === "userExtensions", false);

  return names;
}
