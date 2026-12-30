"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { categoryService } from "@/features/categories/services/category.service";
import type { Category } from "@/features/categories/types/category.types";
import { ROUTES } from "@/constants/routes";

export default function FooterCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const data = await categoryService.getActiveCategories();

        if (active) {
          setCategories(data);
        }
      } catch {
        if (active) {
          setCategories([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <li className="text-sm text-muted-foreground">
        Loading categories...
      </li>
    );
  }

  if (categories.length === 0) {
    return (
      <li className="text-sm text-muted-foreground">
        No active categories available.
      </li>
    );
  }

  return (
    <>
      {categories.map((category) => (
        <li key={category._id}>
          <Link
            href={`${ROUTES.CATEGORIES}?category=${encodeURIComponent(category._id)}`}
            className="text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            {category.name}
          </Link>
        </li>
      ))}
    </>
  );
}
