import { getByLanguage, withLogos } from "@/lib/tmdb/services";
import { InfiniteGrid } from "../media/InfiniteGrid";
import { isKidsRequest } from "@/lib/kids-server";

export async function LanguageResults({ language }: { language: string }) {
  const items = await withLogos(await getByLanguage(language, 1, await isKidsRequest()));
  return <InfiniteGrid initialItems={items} endpoint={`/api/language?lang=${language}`} />
}
