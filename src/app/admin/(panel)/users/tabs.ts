// The tabs on /admin/users. Who a person is comes from what they bought, not from a school role. Staff are the
// accounts that can open the admin. Shared by the server page and the client table.
export type Segment = "buyers" | "subscribers" | "team";
export const SEGMENT_TABS: { label: string; value?: Segment }[] = [
  { label: "All" },
  { label: "Students", value: "buyers" },
  { label: "Signed up", value: "subscribers" },
  { label: "Team", value: "team" },
];
