import type { User } from "../types/types";

export const Avatar = ({
  user,
  size = 28,
}: {
  user?: User | null;
  size?: number;
}) => {
  const style = { width: size, height: size };

  if (user?.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        style={style}
        className="rounded-full object-cover"
      />
    );
  }

  return (
    <span
      style={style}
      className="flex items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-600"
    >
      {user?.name?.[0]?.toUpperCase() ?? "?"}
    </span>
  );
};
