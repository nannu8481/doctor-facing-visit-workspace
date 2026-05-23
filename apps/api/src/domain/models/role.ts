export const USER_ROLES = ["doctor", "non-clinical"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const isUserRole = (value: string): value is UserRole => {
  return USER_ROLES.includes(value as UserRole);
};

