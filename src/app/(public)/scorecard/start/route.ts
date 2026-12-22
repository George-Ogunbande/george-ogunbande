// The old registration URL now opens registration on the new Scorecard.
export function GET(req: Request) {
  return Response.redirect(new URL("/scorecard#register", req.url), 308);
}
