import { describe, expect, it } from "vitest";

import type { AuthTokens, Requires2fa } from "@/app/lib/contracts";
import { isAuthTokens } from "@/app/lib/api/auth";

function tokens(overrides: Partial<AuthTokens> = {}): AuthTokens {
  return {
    access_token: "header.payload.signature",
    refresh_token: "refresh",
    expires_in: "7d",
    user: {
      id: "user-1",
      email: "gerant@wugams.com",
      role: "ROLE_GERANT",
      filiale_id: null,
      two_factor_enabled: false,
      profile_id: null,
    },
    ...overrides,
  };
}

describe("isAuthTokens", () => {
  it("reconnaît une session complète", () => {
    expect(isAuthTokens(tokens())).toBe(true);
  });

  it("privilégie la session même si une métadonnée 2FA accompagne la réponse", () => {
    const withMetadata = { ...tokens(), requires_2fa: false } as AuthTokens;
    expect(isAuthTokens(withMetadata)).toBe(true);
  });

  it("refuse un simple challenge 2FA (aucun jeton)", () => {
    const challenge: Requires2fa = { requires_2fa: true, user_id: "user-1" };
    expect(isAuthTokens(challenge)).toBe(false);
  });

  it("refuse un jeton sans utilisateur exploitable", () => {
    const broken = { access_token: "jwt" } as unknown as AuthTokens;
    expect(isAuthTokens(broken)).toBe(false);
  });
});
