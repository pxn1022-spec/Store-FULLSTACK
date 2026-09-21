export interface login {
  id: number;
  username: string;
  full_name: string;
}
export interface jwtPayload {
  sub: number;
  username: string;
}
