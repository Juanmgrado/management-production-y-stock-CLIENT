import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "../i18n";

export const LanguageSwitcher = ({ className }: { className?: string }) => {
  const { t, i18n } = useTranslation();

  return (
    <select
      value={i18n.language}
      onChange={(event) =>
        i18n.changeLanguage(event.target.value as SupportedLanguage)
      }
      aria-label={t("language.label")}
      className={
        className ??
        "rounded-md border border-gray-300 px-2 py-1.5 text-sm text-gray-700"
      }
    >
      {SUPPORTED_LANGUAGES.map((lng) => (
        <option key={lng} value={lng}>
          {t(`language.${lng}`)}
        </option>
      ))}
    </select>
  );
};
