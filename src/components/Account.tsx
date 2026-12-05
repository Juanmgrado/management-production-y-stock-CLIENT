import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/useAuth";
import { useChangePassword } from "../hooks/useChangePassword";
import { useUpdateAvatar } from "../hooks/useUpdateAvatar";
import { resizeImageToDataUrl } from "../lib/resizeImage";
import { Avatar } from "./Avatar";

const inputClass =
  "rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900";

const IMAGE_ERROR_KEYS: Record<string, string> = {
  "file-read-error": "errors.fileRead",
  "invalid-image": "errors.invalidImage",
  "image-processing-error": "errors.imageProcessing",
};

const AvatarSection = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const updateAvatar = useUpdateAvatar();
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      setError(null);
      const avatarUrl = await resizeImageToDataUrl(file);
      updateAvatar.mutate({ avatarUrl });
    } catch (err) {
      const key =
        err instanceof Error ? IMAGE_ERROR_KEYS[err.message] : undefined;
      setError(t(key ?? "common.unknownError"));
    }
  };

  return (
    <div className="mb-8 flex items-center gap-4 rounded-lg border border-gray-200 bg-white p-4">
      <Avatar user={user} size={56} />
      <div>
        <label className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
          {t("account.changePhoto")}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
        {updateAvatar.isPending && (
          <p className="text-xs text-gray-400">{t("account.uploading")}</p>
        )}
        {(error ?? updateAvatar.error?.message) && (
          <p className="text-xs text-red-600">
            {error ?? updateAvatar.error?.message}
          </p>
        )}
      </div>
    </div>
  );
};

export const Account = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const changePassword = useChangePassword();
  const empty = {
    currentPassword: "",
    newPassword: "",
    repeatNewPassword: "",
  };
  const [form, setForm] = useState(empty);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof empty, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDone(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    changePassword.mutate(form, {
      onSuccess: () => {
        setForm(empty);
        setDone(true);
      },
    });
  };

  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-bold text-gray-900">
        {t("account.title")}
      </h1>

      <AvatarSection />

      <dl className="mb-8 divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white text-sm">
        <div className="flex justify-between px-4 py-3">
          <dt className="text-gray-500">{t("account.name")}</dt>
          <dd className="font-medium text-gray-800">{user?.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3">
          <dt className="text-gray-500">{t("account.email")}</dt>
          <dd className="font-medium text-gray-800">{user?.email}</dd>
        </div>
        <div className="flex justify-between px-4 py-3">
          <dt className="text-gray-500">{t("account.role")}</dt>
          <dd className="font-medium text-gray-800">
            {user?.isAdmin ? t("account.roleAdmin") : t("account.roleUser")}
          </dd>
        </div>
      </dl>

      <h2 className="mb-3 text-lg font-semibold text-gray-900">
        {t("account.changePassword")}
      </h2>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4"
      >
        <input
          type="password"
          placeholder={t("account.currentPassword")}
          value={form.currentPassword}
          onChange={(e) => set("currentPassword", e.target.value)}
          required
          autoComplete="current-password"
          className={inputClass}
        />
        <input
          type="password"
          placeholder={t("account.newPassword")}
          value={form.newPassword}
          onChange={(e) => set("newPassword", e.target.value)}
          required
          autoComplete="new-password"
          className={inputClass}
        />
        <input
          type="password"
          placeholder={t("account.repeatNewPassword")}
          value={form.repeatNewPassword}
          onChange={(e) => set("repeatNewPassword", e.target.value)}
          required
          autoComplete="new-password"
          className={inputClass}
        />

        {changePassword.error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
            {changePassword.error.message}
          </p>
        )}
        {done && (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
            {t("account.passwordUpdated")}
          </p>
        )}

        <button
          type="submit"
          disabled={changePassword.isPending}
          className="mt-1 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {changePassword.isPending
            ? t("account.updating")
            : t("account.updatePassword")}
        </button>
      </form>
    </div>
  );
};
