'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLists } from '@/lib/hooks/useLists';
import { useTags } from '@/lib/hooks/useTags';

const smartLists = [
  { href: '/app/today', label: 'Today', icon: '📅' },
  { href: '/app/tomorrow', label: 'Tomorrow', icon: '📆' },
  { href: '/app/upcoming', label: 'Next 7 Days', icon: '🗓' },
  { href: '/app', label: 'All Tasks', icon: '📥' },
  { href: '/app/completed', label: 'Completed', icon: '✅' },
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
      <div className="flex items-start p-2" style={{ background: 'var(--surface)' }}>
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Expand sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-md text-sm"
        >
          📖
        </button>
      </div>
    );
  }

  return (
    <aside
      className="hidden md:flex md:flex-col shrink-0"
      style={{ width: 'var(--sidebar-width)', background: 'var(--surface)' }}
    >
      <div className="flex items-center justify-end px-3" style={{ height: 'var(--header-height)' }}>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse sidebar"
          className="flex h-7 w-7 items-center justify-center rounded-md text-sm"
          style={{ color: 'var(--foreground-muted)' }}
        >
          📖
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pb-2 space-y-5">
        <div className="space-y-0.5">
          {smartLists.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] hover:bg-[var(--surface-hover)]"
              style={isActive(item.href) ? { background: 'var(--surface-active)' } : undefined}
            >
              <span className="text-[15px]">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="space-y-0.5">
          <div className="flex items-center justify-between px-2.5 pb-1">
            <p
              className="text-xs font-semibold tracking-wide"
              style={{ color: 'var(--foreground-muted)' }}
            >
              Lists
            </p>
            <button
              type="button"
              onClick={handleAddList}
              aria-label="Add list"
              className="text-sm leading-none"
              style={{ color: 'var(--foreground-muted)' }}
            >
              +
            </button>
          </div>
          {topLevelLists.map((list) => (
            <div key={list.id}>
              <Link
                href={`/app/list/${list.id}`}
                className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] hover:bg-[var(--surface-hover)]"
                style={
                  isActive(`/app/list/${list.id}`) ? { background: 'var(--surface-active)' } : undefined
                }
              >
                <span className="text-[15px]">{list.is_folder ? '📁' : '📋'}</span>
                {list.name}
              </Link>
              {list.is_folder && (
                <div className="ml-4 border-l pl-2" style={{ borderColor: 'var(--border)' }}>
                  {lists
                    .filter((child) => child.parent_list_id === list.id)
                    .map((child) => (
                      <Link
                        key={child.id}
                        href={`/app/list/${child.id}`}
                        className="flex items-center gap-2.5 rounded-md px-2.5 py-1 text-[13px] hover:bg-[var(--surface-hover)]"
                        style={
                          isActive(`/app/list/${child.id}`)
                            ? { background: 'var(--surface-active)' }
                            : undefined
                        }
                      >
                        <span className="text-[15px]">📋</span>
                        {child.name}
                      </Link>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-0.5">
          <div className="flex items-center justify-between px-2.5 pb-1">
            <p
              className="text-xs font-semibold tracking-wide"
              style={{ color: 'var(--foreground-muted)' }}
            >
              Tags
            </p>
            <button
              type="button"
              onClick={handleAddTag}
              aria-label="Add tag"
              className="text-sm leading-none"
              style={{ color: 'var(--foreground-muted)' }}
            >
              +
            </button>
          </div>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/app/tag/${encodeURIComponent(tag.name)}`}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] hover:bg-[var(--surface-hover)]"
              style={
                isActive(`/app/tag/${tag.name}`) ? { background: 'var(--surface-active)' } : undefined
              }
            >
              <span style={{ color: 'var(--foreground-muted)' }}>#</span>
              {tag.name}
            </Link>
          ))}
        </div>
      </nav>
    </aside>
  );
}
