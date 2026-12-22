// The reference owner dashboard stays blocked. Leads are in Admin > Client Engine.
const blocked = () => new Response("Forbidden", { status: 403 });
export { blocked as GET, blocked as POST };
