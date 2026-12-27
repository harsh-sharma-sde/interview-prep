import type { components } from "./api-types";
export type Blog = components["schemas"]["BlogOut"];
export type BlogInput = components["schemas"]["BlogIn"];
export type Experience = components["schemas"]["ExperienceOut"];
export type ExperienceInput = components["schemas"]["ExperienceIn"];
export type Section = BlogInput["sections"][number];
export type QA = Section["qas"][number];
export type Visibility = Section["visibility"];
export type Lang = keyof QA["question"];
