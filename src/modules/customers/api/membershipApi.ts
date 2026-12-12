import { baseApi, type Page } from "@/lib/http/baseApi";
import {
  organizationHeaders,
  type OrganizationScope,
} from "@/modules/session/tenantApi";

export interface MembershipPlan {
  id: string;
  name: string;
  description: string | null;
  discountBps: number;
  isActive: boolean;
}
export interface Membership {
  id: string;
  planId: string;
  customerProfileId: string;
  startsAt: string;
  endsAt: string;
  discountBps: number;
  status: string;
}
const options = (scope: OrganizationScope) => ({
  headers: organizationHeaders(scope),
  tenantScope: "organization" as const,
});
const tags = (scope: OrganizationScope) => [
  { type: "Memberships" as const, id: scope.organizationId },
];

export const membershipApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    plans: build.query<
      Page<MembershipPlan>,
      OrganizationScope & { page: number; limit?: number }
    >({
      query: ({ page, limit, ...scope }) => ({
        ...options(scope),
        url: "/organization/membership-plans",
        params: { page, limit },
      }),
      providesTags: (_, __, scope) => tags(scope),
    }),
    memberships: build.query<
      Page<Membership>,
      OrganizationScope & { page: number }
    >({
      query: ({ page, ...scope }) => ({
        ...options(scope),
        url: "/organization/memberships",
        params: { page },
      }),
      providesTags: (_, __, scope) => tags(scope),
    }),
    planChange: build.mutation<
      unknown,
      { scope: OrganizationScope; id?: string; data?: object; retire?: boolean }
    >({
      query: ({ scope, id, data, retire }) => ({
        ...options(scope),
        url: `/organization/membership-plans${id ? `/${id}` : ""}`,
        method: retire ? "DELETE" : id ? "PATCH" : "POST",
        data,
      }),
      invalidatesTags: (_, __, { scope }) => tags(scope),
    }),
    assignMembership: build.mutation<
      Membership,
      { scope: OrganizationScope; data: object; key: string }
    >({
      query: ({ scope, data, key }) => ({
        ...options(scope),
        url: "/organization/memberships/assign",
        method: "POST",
        data,
        headers: { ...organizationHeaders(scope), "Idempotency-Key": key },
      }),
      invalidatesTags: (_, __, { scope }) => tags(scope),
    }),
    updateMembership: build.mutation<
      Membership,
      {
        scope: OrganizationScope;
        id: string;
        status: "active" | "paused" | "cancelled";
      }
    >({
      query: ({ scope, id, status }) => ({
        ...options(scope),
        url: `/organization/memberships/${id}`,
        method: "PATCH",
        data: { status },
      }),
      invalidatesTags: (_, __, { scope }) => tags(scope),
    }),
  }),
});
