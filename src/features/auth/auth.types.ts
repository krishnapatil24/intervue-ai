export type AuthUser = {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicUser = {
  _id: string;
  name: string;
  email: string;
};

export type AuthSession = {
  _id: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
};

export function toPublicUser(user: AuthUser): PublicUser {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
  };
}