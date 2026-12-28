// With the name of the app: the online demo shares its address, and this storage, with other sites
const TOKEN = "woodwork-token";
const USER_ID = "woodwork-user";

export interface StoredSession {
  token: string;
  userId: string;
}

/** Where the session lives between visits. */
export const session = {
  read(): StoredSession | null {
    const token = localStorage.getItem(TOKEN);
    const userId = localStorage.getItem(USER_ID);
    return token && userId ? { token, userId } : null;
  },
  save({ token, userId }: StoredSession) {
    localStorage.setItem(TOKEN, token);
    localStorage.setItem(USER_ID, userId);
  },
  clear() {
    localStorage.removeItem(TOKEN);
    localStorage.removeItem(USER_ID);
  },
};
