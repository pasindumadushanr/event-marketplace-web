"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import {
  BusinessCategory,
  categoryPath,
  orderedCategories,
} from "@/lib/categories";
import { CustomCategoryRequests } from "./CustomCategoryRequests";

const MAX_CATEGORY_SELECTIONS = 10;
const CATALOGUE_ROOT_COUNT = 17;
const catalogueSlug = /^mc(?:00[1-9]|01[0-7])-/;

export function BusinessCategorySelector({
  categoryId,
  categoryIds,
  onChange,
  required = false,
  customCategoryRequests = [],
  onCustomCategoryRequestsChange,
}: {
  categoryId: string;
  categoryIds: string[];
  onChange: (selection: { categoryId: string; categoryIds: string[] }) => void;
  required?: boolean;
  customCategoryRequests?: string[];
  onCustomCategoryRequestsChange?: (names: string[]) => void;
}) {
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  useEffect(() => {
    let active = true;
    api
      .get("/business-categories")
      .then(({ data }) => {
        if (active) {
          setCategories(data);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);
  const selected = [...new Set([categoryId, ...categoryIds].filter(Boolean))];
  const options = orderedCategories(categories.filter((item) => !item.status || item.status === "ACTIVE"));
  const roots = options.filter(({ depth }) => depth === 0).map(({ category }) => category);
  const paths = new Map(options.map(({ category }) => [category.id, categoryPath(categories, category.id)]));
  const activeWithin = (id: string) => selected.filter((item) => paths.get(item)?.some((parent) => parent.id === id));
  const catalogueRoots = new Set(roots.filter((root) => catalogueSlug.test(root.slug) ||
    options.some(({ category }) => category.parentId === root.id && catalogueSlug.test(category.slug))).map((root) => root.id));
  const catalogueReady = catalogueRoots.size === CATALOGUE_ROOT_COUNT;
  const offeredRoots = catalogueReady ? roots.filter((root) => catalogueRoots.has(root.id) || activeWithin(root.id).length) : roots;
  const openRoots = roots.filter((category) => activeWithin(category.id).length);
  const legacy = selected.filter((id) => !paths.has(id));
  const queryKey = query.trim().toLowerCase();
  const matches = (name: string) => name.toLowerCase().includes(queryKey);

  function save(next: string[], replacement?: string) {
    if (next.length > MAX_CATEGORY_SELECTIONS) return;
    onChange({ categoryId: next.includes(categoryId) ? categoryId : replacement ?? next[0] ?? "", categoryIds: next });
  }

  function toggleBranch(id: string, parentId?: string) {
    const existing = activeWithin(id);
    if (existing.length) {
      const next = selected.filter((item) => !existing.includes(item));
      if (parentId && !activeWithin(parentId).some((item) => next.includes(item))) next.push(parentId);
      save(next);
      return;
    }
    // Selecting a more specific service replaces its placeholder parent, so
    // category membership is preserved without using an extra selection slot.
    const next = selected.filter((item) => item !== parentId);
    save([...next, id], categoryId === parentId ? id : undefined);
  }

  function disabled(id: string, parentId?: string) {
    return !activeWithin(id).length && selected.length >= MAX_CATEGORY_SELECTIONS && !selected.includes(parentId ?? "");
  }
  return (
    <div className="space-y-5" data-testid="business-category-selector">
      <fieldset className="min-w-0 rounded-2xl border border-stone-200 bg-stone-50/70 p-4 sm:p-5 space-y-3">
        <legend className="px-1 text-sm font-semibold text-slate-900">
          1. Main categories{required ? " *" : ""}
        </legend>
        <p className="text-sm text-slate-600">
          Select all the main categories that describe your business. You’ll see their subcategories below.
        </p>
        {status === "loading" ? (
          <p className="text-sm text-slate-500">
            Loading categories…
          </p>
        ) : status === "error" ? (
          <p role="alert" className="text-sm text-red-700">
            Categories could not load. Refresh to try again. Your
            selections have not changed.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {offeredRoots.map((root) => (
              <Choice key={root.id} label={catalogueReady && !catalogueRoots.has(root.id) ? `${root.name} (existing selection)` : root.name} checked={!!activeWithin(root.id).length}
                disabled={disabled(root.id)} onChange={() => toggleBranch(root.id)} />
            ))}
            {!offeredRoots.length && <p className="text-sm text-slate-500">No categories are available yet.</p>}
          </div>
        )}
      </fieldset>
      {status === "ready" && !!openRoots.length && (
        <fieldset className="min-w-0 space-y-4 rounded-2xl border border-stone-200 p-4 sm:p-5">
          <legend className="px-1 text-sm font-semibold text-slate-900">2. Subcategories and services</legend>
          <label className="block text-sm font-medium text-slate-700">
            Find a subcategory or service
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" />
          </label>
          {openRoots.map((root) => {
            const groups = options.filter(({ category }) => category.parentId === root.id).map(({ category }) => category);
            return (
              <fieldset key={root.id} className="min-w-0 space-y-2 rounded-lg border border-stone-200 p-3">
                <legend className="px-1 text-sm font-semibold text-slate-900">{root.name}</legend>
                {groups.map((group) => {
                  const services = options.filter(({ category }) => category.parentId === group.id).map(({ category }) => category);
                  const showAllServices = !queryKey || matches(group.name);
                  const shownServices = showAllServices ? services : services.filter((item) => matches(item.name));
                  const checked = !!activeWithin(group.id).length;
                  if (!showAllServices && !shownServices.length && !checked) return null;
                  return (
                    <div key={group.id} className="space-y-1">
                      <Choice label={group.name} checked={checked} disabled={disabled(group.id, root.id)}
                        onChange={() => toggleBranch(group.id, root.id)} />
                      {checked && !!shownServices.length && (
                        <div className="ml-4 space-y-1 border-l border-stone-200 pl-3">
                          {shownServices.map((service) => (
                            <Choice key={service.id} label={service.name} checked={selected.includes(service.id)}
                              disabled={disabled(service.id, group.id)} onChange={() => toggleBranch(service.id, group.id)} />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {!groups.length && <p className="text-sm text-slate-500">No subcategories are available under this category.</p>}
                {!!queryKey && !!groups.length && !groups.some((group) => matches(group.name) || activeWithin(group.id).length ||
                  options.some(({ category }) => category.parentId === group.id && matches(category.name))) && (
                  <p className="text-sm text-slate-500">No matching subcategories or services.</p>
                )}
              </fieldset>
            );
          })}
        </fieldset>
      )}
      {status === "ready" && !!legacy.length && (
        <div className="space-y-2 rounded-lg border border-amber-200 p-3 text-sm">
          <p>Some saved categories are no longer in the list. They’ll stay selected unless you remove them.</p>
          {legacy.map((id, index) => <button key={id} type="button" onClick={() => save(selected.filter((item) => item !== id))}
            className="mr-2 rounded border border-amber-200 px-3 py-2">Remove {categories.find((item) => item.id === id)?.name ?? `saved category ${index + 1}`}</button>)}
        </div>
      )}
      {status === "ready" && selected.length > 1 && (
        <label className="block text-sm font-medium text-slate-700">
          Primary category on your profile
          <select value={categoryId} onChange={(event) => onChange({ categoryId: event.target.value, categoryIds: selected })}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5">
            {selected.map((id, index) => <option key={id} value={id}>
              {paths.get(id)?.map((item) => item.name).join(" → ") ?? `Saved category ${index + 1}`}
            </option>)}
          </select>
        </label>
      )}
      <p className="text-xs text-slate-600" aria-live="polite">{selected.length} of {MAX_CATEGORY_SELECTIONS} category selections used.</p>
      {onCustomCategoryRequestsChange && (
        <CustomCategoryRequests
          value={customCategoryRequests}
          onChange={onCustomCategoryRequestsChange}
        />
      )}
    </div>
  );
}

function Choice({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: () => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-slate-700 has-checked:border-emerald-700 has-checked:bg-emerald-50 has-disabled:cursor-not-allowed has-disabled:opacity-60">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} className="h-4 w-4 shrink-0 accent-emerald-800" />
      <span className="min-w-0 break-words">{label}</span>
    </label>
  );
}
