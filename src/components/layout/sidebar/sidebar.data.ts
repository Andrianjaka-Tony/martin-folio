import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import { ProjectCategory } from "@/types/project.type";

// Fallback while content.json doesn't ship a categories list (old deploys).
const DEFAULT_CATEGORIES: ProjectCategory[] = ["documentary", "sport", "lifestyle", "auto", "tech"];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// "All" + the runtime categories coming from the backoffice (via content.json).
export function buildSidebarItems(
  categories: ProjectCategory[],
): { category: SidebarCategory; label: string }[] {
  const cats = categories.length ? categories : DEFAULT_CATEGORIES;
  return [
    { category: "all", label: "All" },
    ...cats.map((c) => ({ category: c, label: capitalize(c) })),
  ];
}
