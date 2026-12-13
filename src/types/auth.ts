export const ROLES = ["admin", "company", "owner", "marketer"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "أدمن",
  company: "شركة",
  owner: "مالك",
  marketer: "مسوق",
};

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
}
