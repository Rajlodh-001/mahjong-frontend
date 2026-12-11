import { baseApi, type Page } from "@/lib/http/baseApi";
export interface Invitation {
  id: string;
  name: string;
  ownerEmail: string;
  status: "pending" | "accepted" | "cancelled" | "expired";
  expiresAt: string;
}
export const organizationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    invitations: build.query<
      Page<Invitation>,
      { sessionId: string; page: number }
    >({
      query: ({ page }) => ({
        url: "/organizations/invitations",
        params: { page },
        tenantScope: "none",
      }),
      providesTags: ["Invitations"],
    }),
    inviteOwner: build.mutation<
      Invitation,
      { name: string; ownerEmail: string }
    >({
      query: (data) => ({
        url: "/organizations",
        method: "POST",
        data,
        tenantScope: "none",
      }),
      invalidatesTags: ["Invitations"],
    }),
    changeInvitation: build.mutation<
      Invitation,
      { id: string; action: "resend" | "cancel" }
    >({
      query: ({ id, action }) => ({
        url: `/organizations/invitations/${id}/${action}`,
        method: "POST",
        tenantScope: "none",
      }),
      invalidatesTags: ["Invitations"],
    }),
    recoverOwner: build.mutation<
      null,
      {
        organizationId: string;
        replacementEmail: string;
        verificationReason: string;
      }
    >({
      query: (data) => ({
        url: "/platform/owner-recoveries",
        method: "POST",
        data,
        tenantScope: "none",
      }),
    }),
  }),
});
