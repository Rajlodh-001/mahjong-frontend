import { baseApi } from "@/lib/http/baseApi";
import { storeHeaders, type StoreScope } from "@/modules/session/tenantApi";

export interface Hours {
  timeZone: string;
  days: {
    dayOfWeek: number;
    opensAtTime: string | null;
    closesAtTime: string | null;
  }[];
}
export interface Policy {
  cancellationCutoffHours: number;
  maxBookingsPerUserPerDay: number;
  holdTtlMinutes: number;
}
const hoursPath = "/store/operating-hours";
const policyPath = "/store/settings/policies";
const tags = (scope: StoreScope) => [
  { type: "Tables" as const, id: scope.organizationId },
  { type: "Availability" as const, id: scope.storeId },
];
export const storeSettingsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    hours: build.query<Hours, StoreScope>({
      query: (scope) => ({ url: hoursPath, headers: storeHeaders(scope) }),
      providesTags: (_, __, scope) => tags(scope),
    }),
    policy: build.query<Policy, StoreScope>({
      query: (scope) => ({ url: policyPath, headers: storeHeaders(scope) }),
      providesTags: (_, __, scope) => tags(scope),
    }),
    updateSettings: build.mutation<
      Hours | Policy,
      { scope: StoreScope; resource: "hours" | "policy"; data: Hours | Policy }
    >({
      query: ({ scope, resource, data }) => ({
        url: resource === "hours" ? hoursPath : policyPath,
        headers: storeHeaders(scope),
        method: "PATCH",
        data,
      }),
      invalidatesTags: (result, _, { scope }) => (result ? tags(scope) : []),
    }),
  }),
});
