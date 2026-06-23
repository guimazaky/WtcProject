import type { ApiRole, AuthResponse } from "@/lib/api";

export type UserRole = "operator" | "user";

let currentRole: UserRole = "user";
let currentToken = "";
let currentUser: AuthResponse["user"] | null = null;

export function setCurrentSession(auth: AuthResponse) {
  currentToken = auth.token;
  currentUser = auth.user;
  currentRole = mapApiRoleToAppRole(auth.user.role);
}

export function setCurrentUserRole(role: UserRole) {
  currentRole = role;
}

export function getCurrentUserRole() {
  return currentRole;
}

export function getCurrentToken() {
  return currentToken;
}

export function hasCurrentSession() {
  return Boolean(currentToken);
}

export function getCurrentUser() {
  return currentUser;
}

export function setCurrentUser(user: AuthResponse["user"]) {
  currentUser = user;
  currentRole = mapApiRoleToAppRole(user.role);
}

export function clearCurrentSession() {
  currentToken = "";
  currentUser = null;
  currentRole = "user";
}

export function isOperatorRole(role: UserRole) {
  return role === "operator";
}

function mapApiRoleToAppRole(role: ApiRole): UserRole {
  return role === "operador" ? "operator" : "user";
}
