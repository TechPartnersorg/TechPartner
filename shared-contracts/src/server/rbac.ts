import type { UserRole } from "../types.ts";

export type Permission =
  | "catalog:read"
  | "catalog:write"
  | "pricing:write"
  | "inquiries:read"
  | "inquiries:write"
  | "reviews:read"
  | "reviews:moderate"
  | "customers:read"
  | "customers:write"
  | "analytics:read"
  | "audit:read"
  | "admin_users:manage";

export type RoleDefinition = {
  id: string;
  name: UserRole;
  description: string;
  permissions: Permission[];
};

export const RBAC_ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    id: "role-customer",
    name: "customer",
    description: "Public customer account able to view own inquiries/projects and submit reviews.",
    permissions: [],
  },
  {
    id: "role-support-agent",
    name: "support_agent",
    description: "Staff agent able to view inquiries, moderate reviews, and inspect customer records.",
    permissions: [
      "catalog:read",
      "inquiries:read",
      "inquiries:write",
      "reviews:read",
      "reviews:moderate",
      "customers:read",
      "analytics:read",
    ],
  },
  {
    id: "role-catalog-editor",
    name: "catalog_editor",
    description: "Catalog manager able to update websites, features, and pricing configurations.",
    permissions: [
      "catalog:read",
      "catalog:write",
      "pricing:write",
      "reviews:read",
      "analytics:read",
    ],
  },
  {
    id: "role-admin",
    name: "admin",
    description: "Full operational administrator for studio catalog, pricing, inquiries, reviews, customers, and analytics.",
    permissions: [
      "catalog:read",
      "catalog:write",
      "pricing:write",
      "inquiries:read",
      "inquiries:write",
      "reviews:read",
      "reviews:moderate",
      "customers:read",
      "customers:write",
      "analytics:read",
      "audit:read",
    ],
  },
  {
    id: "role-super-admin",
    name: "super_admin",
    description: "Root platform administrator including admin user and role management.",
    permissions: [
      "catalog:read",
      "catalog:write",
      "pricing:write",
      "inquiries:read",
      "inquiries:write",
      "reviews:read",
      "reviews:moderate",
      "customers:read",
      "customers:write",
      "analytics:read",
      "audit:read",
      "admin_users:manage",
    ],
  },
];

const PERMISSION_MAP = new Map<UserRole, Set<Permission>>(
  RBAC_ROLE_DEFINITIONS.map((r) => [r.name, new Set(r.permissions)])
);

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return PERMISSION_MAP.get(role)?.has(permission) ?? false;
}

export function isAdminRole(role: UserRole): boolean {
  return role !== "customer";
}
