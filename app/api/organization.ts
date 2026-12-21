import { getOrganizationSgid, type Translations } from "~/api/common";

export interface Organization {
  sgid: string;
  name: string;
  name_translations: Translations;
  acronym: string;
  acronym_translations: Translations;
}

export function useOrganizationApi() {
  const { $controlAPI } = useNuxtApp();

  async function getOrganizations(): Promise<Organization[]> {
    const { items } = await $controlAPI<{ items: Organization[] }>(
      `organizations`,
    );
    return items;
  }

  async function getOrganization(): Promise<Organization> {
    const organizationSgid = getOrganizationSgid();
    const org = await $controlAPI<Organization>(
      `organizations/${organizationSgid}`,
    );
    return org;
  }

  return {
    getOrganizations,
    getOrganization,
  };
}
