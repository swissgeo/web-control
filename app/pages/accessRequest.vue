<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import * as v from "valibot";
import type { Organization } from "~/api/organization";
import { useOrganizationApi } from "~/api/organization";
import { useUsersApi, type AccessRequest } from "~/api/users";

const { setPageTitle } = useMeta();
const { formatDateTime } = useDateTimeFormat();
const { toastError, toastSuccess } = useToastHelpers();

const organizations = ref<Organization[]>([]);
const pendingAccessRequest = ref<AccessRequest | null>(null);

setPageTitle($t("accessRequest.pageTitle"));

onMounted(async () => {
  try {
    organizations.value = await useOrganizationApi().getOrganizations();
  } catch (err: unknown) {
    console.error("Failed to load organizations", err);
    toastError($t("common.loadError"));
  }

  try {
    pendingAccessRequest.value = await useUsersApi().pendingAccessRequest();
  } catch (err: unknown) {
    console.error("Failed to load pending access request", err);
    toastError($t("common.loadError"));
  }
});

export type AccessRequestSchema = v.InferOutput<typeof schema>;
const schema = v.object({
  organization_sgid: v.pipe(
    v.string(() => $t("validation.required")),
    v.nonEmpty(() => $t("validation.required")),
  ),
});

const formState = reactive({
  organization_sgid: undefined as string | undefined,
});

async function handleSubmit(event: FormSubmitEvent<AccessRequestSchema>) {
  console.log("submit", event.data);
  try {
    pendingAccessRequest.value = await useUsersApi().createAccessRequest(
      event.data.organization_sgid,
    );
    toastSuccess($t("accessRequest.requestSubmitted"));
  } catch (err: unknown) {
    console.error("Failed to create access request", err);
    toastError($t("accessRequest.requestFailed"));
  }
}

async function handleCancelRequest(requestId: string) {
  try {
    await useUsersApi().cancelAccessRequest(requestId);
    pendingAccessRequest.value = null;
    toastSuccess($t("accessRequest.requestCancelled"));
  } catch (err: unknown) {
    console.error("Failed to cancel access request", err);
    toastError($t("accessRequest.requestFailed"));
  }
}
</script>

<template>
  <UPage>
    <UPageHeader
      :title="$t('accessRequest.pageTitle')"
      :ui="{
        root: 'p-2',
      }"
    />
    <UPageBody>
      <UPageSection
        v-if="!pendingAccessRequest"
        :ui="{ container: 'py-4! gap-4!' }"
        :title="$t('accessRequest.requestAccessTitle')"
        :description="$t('accessRequest.requestAccessSubtitle')"
      >
        <UPageCard :description="$t('accessRequest.requestAccessDescription')">
          <UForm
            :schema="schema"
            :state="formState"
            @submit="handleSubmit($event)"
          >
            <div class="flex shrink-0 flex-col flex-wrap gap-4 p-6">
              <UFormField
                :label="$t('organization.title')"
                name="organization_sgid"
              >
                <USelectMenu
                  v-model="formState.organization_sgid"
                  :search-input="false"
                  class="w-full max-w-200"
                  :items="[
                    ...organizations.map((org) => ({
                      label: org.name,
                      value: org.sgid,
                    })),
                  ]"
                  value-key="value"
                />
              </UFormField>
            </div>
            <div class="flex shrink-0 justify-end p-6">
              <UButton
                class="m-1"
                type="submit"
                :label="$t('common.submit')"
                color="primary"
              />
            </div>
          </UForm>
        </UPageCard>
      </UPageSection>
      <UPageSection
        v-if="pendingAccessRequest"
        :ui="{ container: 'py-4! gap-4!' }"
        :title="$t('accessRequest.pendingTitle')"
        :description="$t('accessRequest.pendingSubtitle')"
      >
        <UPageCard
          :ui="{ root: 'p-4' }"
          :title="pendingAccessRequest.organization_acronym"
          :description="formatDateTime(pendingAccessRequest.created)"
        >
          {{
            $t("accessRequest.pendingDescription", {
              organization_name: pendingAccessRequest.organization_name,
            })
          }}
          <div class="flex shrink-0 justify-end p-6">
            <UButton
              class="m-1"
              :label="$t('accessRequest.cancelRequest')"
              color="primary"
              @click="handleCancelRequest(pendingAccessRequest.id)"
            />
          </div>
        </UPageCard>
      </UPageSection>
    </UPageBody>
  </UPage>
</template>
