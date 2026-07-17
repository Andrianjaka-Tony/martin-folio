import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";
import { ProjectCategory } from "@/types/project.type";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// "All" + the categories in use for the current page type. No fallback list:
// an empty input legitimately means "no categorized projects here" and only
// All is shown.
export function buildSidebarItems(
  categories: ProjectCategory[],
): { category: SidebarCategory; label: string }[] {
  return [
    { category: "all", label: "All" },
    ...categories.map((c) => ({ category: c, label: capitalize(c) })),
  ];
}
