import { getOrganizationSgid } from "~/api/common";

export interface MachineUser {
  client_id: string;
  client_secret?: string;
  name: string;
}

export interface CreateMachineUserRequest {
  name: string;
  tokenDuration: number;
}

export function useMachineUsersApi() {
  const { $controlAPI } = useNuxtApp();

  async function getMachineUsers(): Promise<MachineUser[]> {
    const organizationSgid = getOrganizationSgid();
    const { items } = await $controlAPI<{ items: MachineUser[] }>(
      `organizations/${organizationSgid}/machineusers`,
    );
    return items;
  }

  async function createMachineUser(
    request: CreateMachineUserRequest,
  ): Promise<MachineUser> {
    const organizationSgid = getOrganizationSgid();
    return await $controlAPI(`organizations/${organizationSgid}/machineusers`, {
      method: "POST",
      body: request,
    });
  }

  async function deleteMachineUser(clientId: string): Promise<void> {
    const organizationSgid = getOrganizationSgid();
    await $controlAPI(
      `organizations/${organizationSgid}/machineusers/${clientId}`,
      {
        method: "DELETE",
      },
    );
  }

  return {
    getMachineUsers,
    createMachineUser,
    deleteMachineUser,
  };
}
