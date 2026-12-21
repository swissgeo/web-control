import { getOrganizationSgid, type Translations } from "~/api/common";

export interface Unit {
  sgid: string;
  name: string;
  name_translations: Translations;
  organization_sgid: string;
}

export function useUnitsApi() {
  const { $controlAPI } = useNuxtApp();

  async function getUnits(): Promise<Unit[]> {
    return getUnitsByOrganization(getOrganizationSgid());
  }

  // Special case for superuser we can pass an organization id
  async function getUnitsByOrganization(
    organizationSgid: string,
  ): Promise<Unit[]> {
    const { items } = await $controlAPI<{ items: Unit[] }>(
      `organizations/${organizationSgid}/units`,
    );
    return items;
  }

  async function createUnit(unit: Unit): Promise<Unit> {
    const organizationSgid = getOrganizationSgid();
    const newUnit = await $controlAPI<Unit>(
      `organizations/${organizationSgid}/units`,
      {
        method: "POST",
        body: JSON.stringify({
          name_translations: unit.name_translations,
        }),
      },
    );
    return newUnit;
  }
  async function updateUnit(unit: Unit): Promise<Unit> {
    const organizationSgid = getOrganizationSgid();
    const newUnit = await $controlAPI<Unit>(
      `organizations/${organizationSgid}/units/${unit.sgid}`,
      {
        method: "PUT",
        body: JSON.stringify({
          name_translations: unit.name_translations,
        }),
      },
    );
    return newUnit;
  }

  async function deleteUnit(sgid: string): Promise<void> {
    const organizationSgid = getOrganizationSgid();
    await $controlAPI(`organizations/${organizationSgid}/units/${sgid}`, {
      method: "DELETE",
    });
  }

  return {
    getUnits,
    getUnitsByOrganization,
    createUnit,
    updateUnit,
    deleteUnit,
  };
}
