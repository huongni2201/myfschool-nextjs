export type AuthenticatedUser = {
  tokenType: string;
  expiresIn: number;
  role: string;
  userId: string;
  studentCode: string | null;
  fullName: string;
  className: string | null;
};

export type LoginBackendData = AuthenticatedUser & {
  accessToken: string;
  refreshToken: string;
};
