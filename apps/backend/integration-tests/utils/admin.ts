import {
  IAuthModuleService,
  IUserModuleService,
} from "@medusajs/framework/types";
import { Modules } from "@medusajs/framework/utils";
import jwt from "jsonwebtoken";

export const adminHeaders = {
  headers: {},
};

export const createAdminUser = async (adminHeaders, appContainer) => {
  const userModule: IUserModuleService = appContainer.resolve(Modules.USER);
  const authModule: IAuthModuleService = appContainer.resolve(Modules.AUTH);
  const user = await userModule.createUsers({
    first_name: "Admin",
    last_name: "User",
    email: "admin@medusa.js",
  });

  // The emailpass provider hashes the password itself, so createAdminSession can log in
  // through the real auth route (scrypt-kdf is ESM-only from Medusa 2.24 and can't be required here).
  const registered = await authModule.register("emailpass", {
    body: { email: "admin@medusa.js", password: "somepassword" },
  });
  if (!registered.success || !registered.authIdentity) {
    throw new Error(`Admin registration failed: ${registered.error}`);
  }
  const authIdentity = await authModule.updateAuthIdentities({
    id: registered.authIdentity.id,
    app_metadata: {
      user_id: user.id,
    },
  });

  const token = jwt.sign(
    {
      actor_id: user.id,
      actor_type: "user",
      auth_identity_id: authIdentity.id,
    },
    process.env.JWT_SECRET!,
    {
      expiresIn: "1d",
    }
  );

  adminHeaders.headers["authorization"] = `Bearer ${token}`;

  return { user, authIdentity };
};

/**
 * Logs the user from createAdminUser in through the real auth routes and returns the Admin
 * dashboard's credential: the signed session cookie only, no bearer header.
 */
export const createAdminSession = async (api) => {
  const { token } = (
    await api.post("/auth/user/emailpass", {
      email: "admin@medusa.js",
      password: "somepassword",
    })
  ).data;
  const session = await api.post("/auth/session", {}, {
    headers: { authorization: `Bearer ${token}` },
  });
  const cookie = (session.headers["set-cookie"] ?? [])
    .map((value: string) => value.split(";")[0])
    .find((value: string) => value.startsWith("connect.sid="));
  if (!cookie) {
    throw new Error("Login did not set a session cookie");
  }
  return { headers: { cookie } as Record<string, string> };
};

export const createStoreUser = async ({ api, storeHeaders, email = "test@email.com" }) => {
  const registerToken = (
    await api.post("/auth/customer/emailpass/register", {
      email,
      password: "password",
    })
  ).data.token;

  const customer = (
    await api.post(
      "/store/customers",
      {
        email,
      },
      {
        headers: {
          Authorization: `Bearer ${registerToken}`,
          ...storeHeaders.headers,
        },
      }
    )
  ).data.customer;

  const token = (
    await api.post("/auth/customer/emailpass", {
      email,
      password: "password",
    })
  ).data.token;

  return { customer, token };
};
