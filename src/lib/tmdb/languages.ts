export const LANGUAGES = [
    { code: "de", name: "Alemán" },
    { code: "ar", name: "Árabe" },
    { code: "zh", name: "Chino mandarín" },
    { code: "ko", name: "Coreano" },
    { code: "da", name: "Danés" },
    { code: "es", name: "Español" },
    { code: "fi", name: "Finés" },
    { code: "fr", name: "Francés" },
    { code: "he", name: "Hebreo" },
    { code: "hi", name: "Hindi" },
    { code: "id", name: "Indonesio" },
    { code: "en", name: "Inglés" },
    { code: "it", name: "Italiano" },
    { code: "ja", name: "Japonés" },
    { code: "nl", name: "Neerlandés" },
    { code: "no", name: "Noruego" },
    { code: "pl", name: "Polaco" },
    { code: "pt", name: "Portugués" },
    { code: "sv", name: "Sueco" },
    { code: "tl", name: "Tagalo" },
    { code: "th", name: "Tailandés" },
    { code: "ta", name: "Tamil" },
    { code: "tr", name: "Turco" },
] as const;

export const DEFAULT_LANGUAGE = "en";

export function isLanguage(code: string | undefined): code is string {
    return LANGUAGES.some((language) => language.code === code);
}
