import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

/** Search for the docs. It builds its index from the same pages as the site. */
export const { GET } = createFromSource(source);
