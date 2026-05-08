import { jwtDecode } from "jwt-decode";

type DecodedToken = {
  sub: string; // email
  role: "CUSTOMER" | "RESTAURANT_OWNER" | "ADMIN";
  userId: string;
  exp: number;
};

export const decodeToken = (token: string): DecodedToken => {
  return jwtDecode(token);
};
