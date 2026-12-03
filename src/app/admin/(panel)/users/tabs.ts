// The tabs on /admin/users. Who a person is comes from what they bought, not from a school role. Staff are managed on
// the Team page. Shared by the server page and the client table.
export type Segment = "buyers" | "subscribers";
export const SEGMENT_TABS: { label: string; value?: Segment }[] = [
  { label: "All" },
  { label: "Buyers", value: "buyers" },
  { label: "Signed up", value: "subscribers" },
];
