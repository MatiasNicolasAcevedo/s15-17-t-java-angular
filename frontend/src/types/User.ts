export interface User {
  id_user: number;
  email: string;
  fullName: string;
  /** A path of the API, or a whole address in older accounts. */
  profilePicture: string | null;
  role: "USER" | "ADMIN";
}
