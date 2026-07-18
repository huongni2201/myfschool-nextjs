export const AUTH_COOKIE_NAMES = {
  accessToken: "myfschool_access_token",
  refreshToken: "myfschool_refresh_token",
  user: "myfschool_user",
} as const;

export const REFRESH_TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
