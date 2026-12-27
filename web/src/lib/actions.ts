"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "./api";
import type { BlogInput, ExperienceInput } from "./types";

export async function authenticate(_: string, form: FormData) {
  const body = { email: String(form.get("email")), password: String(form.get("password")) };
  const path = form.get("mode") === "register" ? "/auth/register" : "/auth/login";
  const { data, error } = await (await api()).POST(path, { body });
  if (!data) return JSON.stringify(error?.detail);
  (await cookies()).set("token", data.access_token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 43200,
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete("token");
  redirect("/login");
}

export async function saveBlog(body: BlogInput, id?: number) {
  const client = await api();
  const { data, error } = id
    ? await client.PUT("/blogs/{id}", { params: { path: { id } }, body })
    : await client.POST("/blogs", { body });
  if (!data) return JSON.stringify(error?.detail);
  redirect(`/blogs/${data.id}`);
}

export async function deleteBlog(id: number) {
  await (await api()).DELETE("/blogs/{id}", { params: { path: { id } } });
  redirect("/");
}

export async function saveExperience(body: ExperienceInput, id?: number) {
  const client = await api();
  const { data, error } = id
    ? await client.PUT("/experiences/{id}", { params: { path: { id } }, body })
    : await client.POST("/experiences", { body });
  if (!data) return JSON.stringify(error?.detail);
  redirect(`/experiences/${data.id}`);
}

export async function deleteExperience(id: number) {
  const { error } = await (await api()).DELETE("/experiences/{id}", { params: { path: { id } } });
  if (error) throw new Error(JSON.stringify(error.detail));
  redirect("/experiences");
}
