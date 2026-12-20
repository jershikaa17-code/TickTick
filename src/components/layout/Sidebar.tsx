'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLists } from '@/lib/hooks/useLists';
import { useTags } from '@/lib/hooks/useTags';

const smartLists = [
  { href: '/app/today', label: 'Today' },
  { href: '/app/tomorrow', label: 'Tomorrow' },
  { href: '/app/upcoming', label: 'Upcoming' },
  { href: '/app', label: 'All Tasks' },
  { href: '/app/completed', label: 'Completed' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { lists, createList } = useLists();
  const { tags, createTag } = useTags();

  const topLevelLists = lists.filter((l) => !l.parent_list_id);

  function isActive(href: string) {
    return pathname === href;
  }

  async function handleAddList() {
    const name = window.prompt('List name');
    if (name?.trim()) await createList(name.trim());
  }

  async function handleAddTag() {
    const name = window.prompt('Tag name');
    if (name?.trim()) await createTag(name.trim());
  }

  if (collapsed) {
    return (
      <div
        className="flex items-start border-r p-2"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Expand sidebar"
          className="rounded-md px-2 py-1 text-sm"
        >
          ☰
        </button>
      </div>
    );
  }

  return (
    <aside
      className="hidden md:flex md:flex-col shrink-0 border-r"
      style={{
        width: 'var(--sidebar-width)',
        borderColor: 'var(--border)',
        background: 'var(--surface)',
      }}
    >
      <div
        className="flex items-center justify-between px-4 font-semibold"
        style={{ height: 'var(--header-height)' }}
      >
        TickTick Clone
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse sidebar"
          className="text-sm font-normal"
        >
          ☰
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-4">
        <div className="space-y-1">
          <p className="px-2 pt-2 pb-1 text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>
            Smart Lists
          </p>
          {smartLists.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-2 py-1.5 text-sm hover:bg-[var(--surface-hover)]"
              style={isActive(item.href) ? { background: 'var(--surface-hover)' } : undefined}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between px-2 pt-2 pb-1">
            <p className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>
              Lists
            </p>
            <button type="button" onClick={handleAddList} aria-label="Add list" className="text-xs">
              +
            </button>
          </div>
          {topLevelLists.map((list) => (
            <div key={list.id}>
              <Link
                href={`/app/list/${list.id}`}
                className="block rounded-md px-2 py-1.5 text-sm hover:bg-[var(--surface-hover)]"
                style={isActive(`/app/list/${list.id}`) ? { background: 'var(--surface-hover)' } : undefined}
              >
                {list.is_folder ? '📁 ' : ''}
                {list.name}
              </Link>
              {list.is_folder && (
                <div className="ml-3 border-l pl-2" style={{ borderColor: 'var(--border)' }}>
                  {lists
                    .filter((child) => child.parent_list_id === list.id)
                    .map((child) => (
                      <Link
                        key={child.id}
                        href={`/app/list/${child.id}`}
                        className="block rounded-md px-2 py-1 text-sm hover:bg-[var(--surface-hover)]"
                        style={
                          isActive(`/app/list/${child.id}`)
                            ? { background: 'var(--surface-hover)' }
                            : undefined
                        }
                      >
                        {child.name}
                      </Link>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between px-2 pt-2 pb-1">
            <p className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>
              Tags
            </p>
            <button type="button" onClick={handleAddTag} aria-label="Add tag" className="text-xs">
              +
            </button>
          </div>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/app/tag/${encodeURIComponent(tag.name)}`}
              className="block rounded-md px-2 py-1.5 text-sm hover:bg-[var(--surface-hover)]"
              style={
                isActive(`/app/tag/${tag.name}`) ? { background: 'var(--surface-hover)' } : undefined
              }
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
