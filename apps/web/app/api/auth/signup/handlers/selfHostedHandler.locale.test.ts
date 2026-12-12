import type { Mock } from "vitest";
import { vi } from "vitest";

import {
  prismaMock,
  resetPrismaMock,
} from "@calcom/features/auth/signup/handlers/__tests__/mocks/prisma.mocks";
import {
  createMockTeam,
  createMockFoundToken,
} from "@calcom/features/auth/signup/handlers/__tests__/mocks/signup.factories";
import { createSignupBody } from "@calcom/features/auth/signup/handlers/__tests__/mocks/signup.factories";

const mockFindTokenByToken: Mock = vi.fn();
const mockValidateAndGetCorrectedUsernameForTeam: Mock = vi.fn();

vi.mock("next/server", async () => {
  const { createNextServerMock } = await import(
    "@calcom/features/auth/signup/handlers/__tests__/mocks/next.mocks"
  );
  return createNextServerMock();
});
vi.mock("@calcom/prisma", async () => {
  const { createPrismaMock } = await import(
    "@calcom/features/auth/signup/handlers/__tests__/mocks/prisma.mocks"
  );
  return createPrismaMock();
});
vi.mock("@calcom/prisma/client", async () => {
  const { createPrismaMock } = await import(
    "@calcom/features/auth/signup/handlers/__tests__/mocks/prisma.mocks"
  );
  return createPrismaMock();
});
vi.mock("@calcom/lib/logger", () => ({
  default: { getSubLogger: () => ({ warn: vi.fn(), error: vi.fn(), debug: vi.fn(), info: vi.fn() }) },
}));
vi.mock("@calcom/lib/auth/hashPassword", () => ({ hashPassword: vi.fn().mockResolvedValue("hashed") }));
vi.mock("@calcom/lib/slugify", () => ({ default: vi.fn((s: string) => s.toLowerCase()) }));
vi.mock("@calcom/lib/constants", () => ({ IS_PREMIUM_USERNAME_ENABLED: false }));
vi.mock("@calcom/lib/server/username", () => ({
  isUsernameReservedDueToMigration: vi.fn().mockResolvedValue(false),
}));
vi.mock("@calcom/features/auth/lib/verifyEmail", () => ({ sendEmailVerification: vi.fn() }));
vi.mock("@calcom/features/auth/signup/utils/createOrUpdateMemberships", () => ({
  createOrUpdateMemberships: vi.fn(),
}));
vi.mock("@calcom/features/auth/signup/utils/validateUsername", () => ({
  validateAndGetCorrectedUsernameAndEmail: vi.fn().mockResolvedValue({ isValid: true, username: "testuser" }),
}));
vi.mock("@calcom/features/auth/signup/utils/organization", () => ({ joinAnyChildTeamOnOrgInvite: vi.fn() }));
vi.mock("@calcom/features/auth/signup/utils/prefillAvatar", () => ({ prefillAvatar: vi.fn() }));
vi.mock("@calcom/features/auth/signup/utils/token", () => ({
  findTokenByToken: (...args: unknown[]) => mockFindTokenByToken(...args),
  throwIfTokenExpired: vi.fn(),
  validateAndGetCorrectedUsernameForTeam: (...args: unknown[]) =>
    mockValidateAndGetCorrectedUsernameForTeam(...args),
}));

// Import after mocks
import handler from "./selfHostedHandler";

vi.mock("@calcom/i18n/server", () => ({ getTranslation: vi.fn().mockResolvedValue((k: string) => k) }));

function call(overrides: Parameters<typeof createSignupBody>[0] = {}) {
  return handler(createSignupBody(overrides) as unknown as Record<string, string>);
}

describe("selfHostedHandler registration locale", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetPrismaMock();
    mockFindTokenByToken.mockResolvedValue(createMockFoundToken());
    mockValidateAndGetCorrectedUsernameForTeam.mockResolvedValue("testuser");
    prismaMock.team.findUnique.mockResolvedValue(createMockTeam() as never);
    prismaMock.verificationToken.delete.mockResolvedValue({} as never);
    prismaMock.user.create.mockResolvedValue({ id: 1 } as never);
    prismaMock.user.upsert.mockResolvedValue({ id: 1 } as never);
  });

  it("stores fa locale with Saturday week start for new users", async () => {
    const res = await call({ language: "fa" });
    expect(res.status).toBe(201);
    expect(prismaMock.user.create.mock.calls[0][0].data).toMatchObject({ locale: "fa", weekStart: "Saturday" });
  });

  it("stores en locale with Sunday week start for new users", async () => {
    await call({ language: "en" });
    expect(prismaMock.user.create.mock.calls[0][0].data).toMatchObject({ locale: "en", weekStart: "Sunday" });
  });

  it("stores locale on invited-user creation but never in the upsert update branch", async () => {
    await call({ language: "fa", token: "tok" });
    const args = prismaMock.user.upsert.mock.calls[0][0];
    expect(args.create).toMatchObject({ locale: "fa", weekStart: "Saturday" });
    expect(args.update).not.toHaveProperty("locale");
    expect(args.update).not.toHaveProperty("weekStart");
  });
});
