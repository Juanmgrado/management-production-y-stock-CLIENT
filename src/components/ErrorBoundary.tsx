import { Component, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

const ErrorFallback = () => {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 p-6 text-center">
      <p className="text-lg font-semibold text-gray-900">
        {t("errorBoundary.title")}
      </p>
      <p className="text-sm text-gray-500">{t("errorBoundary.subtitle")}</p>
      <button
        onClick={() => window.location.reload()}
        className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
      >
        {t("errorBoundary.reload")}
      </button>
    </div>
  );
};

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return <ErrorFallback />;
  }
}
