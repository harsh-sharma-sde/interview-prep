import "server-only";
import createClient from "openapi-fetch";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { paths } from "./api-types";

export async function api() {
  const token = (await cookies()).get("token")?.value;
  return createClient<paths>({
    baseUrl: process.env.API_URL,
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

export async function requireUser() {
  const { data } = await (await api()).GET("/auth/me");
  if (!data) redirect("/login");
  return data;
}
