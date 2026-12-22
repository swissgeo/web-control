import type { UserProfile } from "oidc-client-ts";

export interface Profile {
  sub: string;
  firstName: string;
  lastName: string;
  email: string;
  organizationSgid?: string;
  unitSgid?: string;
  roles?: string[];
  isSuperUser: boolean;
}

export const EMPTY_PROFILE: Profile = {
  sub: "",
  firstName: "",
  lastName: "",
  email: "",
  organizationSgid: undefined,
  unitSgid: undefined,
  roles: [],
  isSuperUser: false,
};

export function profileFromUserProfile(
  profile: UserProfile | undefined,
  superuserGroup: string,
): Profile {
  const groups = cognitoGroupsFromProfile(profile) ?? [];
  return {
    sub: stringClaim(profile, "sub"),
    firstName: stringClaim(profile, "given_name"),
    lastName: stringClaim(profile, "family_name"),
    email: stringClaim(profile, "email"),
    organizationSgid: sgidFromGroups(groups, "org_"),
    unitSgid: sgidFromGroups(groups, "unt_"),
    roles: cognitoRolesFromProfile(profile) ?? [],
    isSuperUser: superuserGroup ? groups.includes(superuserGroup) : false,
  };
}

function stringClaim(profile: UserProfile | undefined, claim: string): string {
  const value = profile?.[claim];
  return typeof value === "string" ? value : "";
}

function cognitoGroupsFromProfile(
  profile: UserProfile | undefined,
): string[] | undefined {
  const groups = profile?.["cognito:groups"];
  if (!Array.isArray(groups)) {
    return undefined;
  }
  return groups.every((group) => typeof group === "string")
    ? groups
    : undefined;
}

function cognitoRolesFromProfile(
  profile: UserProfile | undefined,
): string[] | undefined {
  const roles = profile?.["custom:roles"];
  if (typeof roles === "string") {
    return roles
      .split(",")
      .map((role) => role.trim())
      .filter(Boolean);
  }
  return undefined;
}

// Group names are the sgids themselves (e.g. "org_…", "unt_…").
function sgidFromGroups(groups: string[], prefix: string): string | undefined {
  return groups.find((group) => group.startsWith(prefix));
}
