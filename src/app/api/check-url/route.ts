import { resolveSafeTarget, UrlSafetyError } from "@/lib/url-safety";

export const runtime = "nodejs";

/** Étape 1 : valide l'adresse. Aucune requête n'est envoyée au site. */
export async function POST(request: Request) {
  let input: unknown;
  try {
    input = ((await request.json()) as { url?: unknown } | null)?.url;
  } catch {
    input = undefined;
  }
  if (typeof input !== "string") {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  try {
    const { url } = await resolveSafeTarget(input);
    // Le check ne porte que sur la page d'accueil.
    return Response.json({ url: `${url.origin}/`, hostname: url.hostname });
  } catch (error) {
    if (error instanceof UrlSafetyError) {
      return Response.json({ error: error.message, code: error.code }, { status: 422 });
    }
    throw error;
  }
}
