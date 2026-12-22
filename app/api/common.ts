export interface Translations {
  de: string;
  fr: string;
  en: string;
  it?: string;
  rm?: string;
}

export function getOrganizationSgid(): string {
  const authStore = useAuthStore();
  const profileOrganizationSgid = authStore.profile.organizationSgid;
  if (profileOrganizationSgid) return profileOrganizationSgid;

  throw new Error("No organization SGID available in auth store.");
}
