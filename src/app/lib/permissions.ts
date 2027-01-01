/** The backend's permission for writing learning content, exercises and contests. */
export const ACADEMY_PERMISSION = "academy";

/**
 * Whether the user may open the content-management screens. It only decides what is
 * shown: the backend checks the permission again on every write.
 */
export function canManageContent(user: Pick<IUser, "permissions"> | null) {
  return !!user?.permissions.includes(ACADEMY_PERMISSION);
}
