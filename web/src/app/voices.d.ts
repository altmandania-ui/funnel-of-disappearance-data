// Built by the "voices" plugin in vite.config.ts from data/survivors.json (approved, public entries only).
declare module "virtual:voices" {
  export interface Voice {
    id: string; name: string; one_line_he: string; quote_en: string;
    quote_he: string | null; quote_he_note: string | null; film_line_he: string;
    source_title: string | null; source_url: string; source_publisher: string; source_date: string | null;
    /** ISO 3166 alpha-3, only where the entry's own description names the country */
    origin_country: string | null;
    held_in: string | null;
  }
  const voices: Voice[];
  export default voices;
}
