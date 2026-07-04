"use client";

import Link from "next/link";

import { useSidebar } from "@/providers/sidebar.provider";

import { X } from "lucide-react";
import { SidebarLink } from "@/components/layout/sidebar/sidebar-link";

import { SidebarCategory } from "@/components/layout/sidebar/sidebar.type";

import { buildSidebarItems } from "@/components/layout/sidebar/sidebar.data";
import { useCategories } from "@/providers/loading.provider";

type SidebarItemsProps = {
  category: SidebarCategory;
  changeCategory: (category: SidebarCategory) => void;
  resetCategory: () => void;
};
export function SidebarLinks({
  category: currentCategory,
  changeCategory,
  resetCategory,
}: SidebarItemsProps) {
  const { close } = useSidebar();
  const items = buildSidebarItems(useCategories());

  return (
    <div className="w-full flex items-center justify-between gap-3 text-xs uppercase tracking-tight leading-none">
      <div className="flex gap-6 max-md:gap-3">
        {items.map((item) => (
          <div key={item.category} className="nav-item" style={{ opacity: 0 }}>
            <SidebarLink
              category={item.category}
              currentCategory={currentCategory}
              changeCategory={changeCategory}
            >
              {item.label}
            </SidebarLink>
          </div>
        ))}
      </div>
      <Link
        href="#"
        className="shrink-0"
        onClick={(e) => {
          e.preventDefault();
          close(resetCategory);
        }}
      >
        <X
          className="nav-item h-3.5 w-3.5 -translate-y-px cursor-pointer!"
          style={{ opacity: 0 }}
          strokeWidth={1}
        />
      </Link>
    </div>
  );
}
