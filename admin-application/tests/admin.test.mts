import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  authenticateSessionToken,
  createAdminUser,
  createTestDatabase,
  hasPermission,
  listAuditLogs,
  loginWithCredentials,
  registerCustomerAccount,
  revokeSessionToken,
  updateAdminUserRoleStatus,
  upsertWebsite,
} from "@wds/shared/server";

test("Admin RBAC enforces least-privilege permissions per staff role", () => {
  assert.equal(hasPermission("support_agent", "inquiries:read"), true);
  assert.equal(hasPermission("support_agent", "reviews:moderate"), true);
  assert.equal(hasPermission("support_agent", "pricing:write"), false);
  assert.equal(hasPermission("support_agent", "admin_users:manage"), false);

  assert.equal(hasPermission("catalog_editor", "catalog:write"), true);
  assert.equal(hasPermission("catalog_editor", "pricing:write"), true);
  assert.equal(hasPermission("catalog_editor", "customers:write"), false);

  assert.equal(hasPermission("admin", "customers:write"), true);
  assert.equal(hasPermission("admin", "audit:read"), true);
  assert.equal(hasPermission("admin", "admin_users:manage"), false);

  assert.equal(hasPermission("super_admin", "admin_users:manage"), true);
});

test("Admin login isolation, session revocation, suspension, and audit logs", async () => {
  const db = await createTestDatabase(":memory:");
  try {
    // Public customer cannot authenticate into admin scope
    await registerCustomerAccount(db, {
      name: "Public User",
      email: "public@user.test",
      password: "Password123",
    });
    await assert.rejects(
      () =>
        loginWithCredentials(db, {
          email: "public@user.test",
          password: "Password123",
          scope: "admin",
        }),
      /Administrator privileges are required/
    );

    const admin = await createAdminUser(db, {
      email: "ops@studio.test",
      name: "Ops Lead",
      password: "StrongPassword123",
      role: "admin",
    });

    const loginRes = await loginWithCredentials(db, {
      email: "ops@studio.test",
      password: "StrongPassword123",
      scope: "admin",
      ip: "127.0.0.1",
      userAgent: "TestRunner/1.0",
    });

    assert.equal(
      (await authenticateSessionToken(db, loginRes.sessionToken, "admin"))?.id,
      admin.id
    );
    // Admin session token must not validate against public customer scope
    assert.equal(
      await authenticateSessionToken(db, loginRes.sessionToken, "customer"),
      null
    );

    await revokeSessionToken(db, loginRes.sessionToken);
    assert.equal(
      await authenticateSessionToken(db, loginRes.sessionToken, "admin"),
      null
    );

    // Suspending admin revokes active sessions and blocks login
    const secondLogin = await loginWithCredentials(db, {
      email: "ops@studio.test",
      password: "StrongPassword123",
      scope: "admin",
    });
    await updateAdminUserRoleStatus(db, admin.id, { status: "suspended" });
    assert.equal(
      await authenticateSessionToken(db, secondLogin.sessionToken, "admin"),
      null
    );

    const logs = await listAuditLogs(db, 10);
    assert.ok(logs.some((l) => l.action === "admin.login"));
  } finally {
    await db.close();
  }
});

test("Admin website CRUD persists custom inventory and security route boundaries hold", async () => {
  const db = await createTestDatabase(":memory:");
  try {
    const saved = await upsertWebsite(db, {
      slug: "zenith-portal",
      name: "Zenith Client Portal",
      tagline: "Enterprise Service Portal",
      category: "saas",
      categoryLabel: "SaaS",
      shortDescription: "Custom SaaS client workspace showcase.",
      description: "Full SaaS workspace showcase.",
      purpose: "Showcase SaaS portal capabilities.",
      targetAudience: "B2B SaaS teams",
      designConcept: "Clean modular panels",
      mainFunctionality: "Auth + dashboards",
      image: "/images/websites/vespera-cloud-desktop.svg",
      technologies: ["React", "Python", "PostgreSQL"],
      features: ["Role-based portal", "Analytics charts"],
      highlights: {
        architecture: "Modular API + Web App",
        responsiveness: "Mobile to Desktop",
        deliveryFormat: "Source or Cloud Launch",
      },
      technicalInventory: {
        includedPages: 6,
        frontendStack: ["React"],
        backendStack: ["Python"],
        database: "PostgreSQL",
        authentication: true,
        adminFunctionality: true,
        paymentIntegration: false,
        whatsappIntegration: false,
        apiIntegrations: ["REST"],
        deploymentRequirements: "Cloud VM or Containers",
        includedServices: ["Auth included"],
        optionalUpgrades: ["Payment gateway"],
      },
      basePrice: 28000,
      availability: "Available for Customization",
      featured: false,
      isActive: true,
      releaseDate: "2026-12-07",
      featureInventory: [
        { featureSlug: "authentication", status: "included" },
        { featureSlug: "payment-gateway", status: "optional_upgrade" },
      ],
    });

    assert.equal(saved.slug, "zenith-portal");
    assert.equal(saved.price, 28000);
    assert.ok(
      saved.featureInventory?.some(
        (f) => f.featureSlug === "authentication" && f.status === "included"
      )
    );
  } finally {
    await db.close();
  }

  // Structural security check: no public admin registration endpoint in admin-application,
  // and no /admin UI inside public-website.
  const adminRegRoute = path.resolve(
    process.cwd(),
    "src/app/api/auth/register/route.ts"
  );
  const publicAdminDir = path.resolve(
    process.cwd(),
    "../public-website/src/app/admin"
  );
  assert.equal(existsSync(adminRegRoute), false);
  assert.equal(existsSync(publicAdminDir), false);
});
