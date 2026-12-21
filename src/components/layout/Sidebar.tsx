'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLists } from '@/lib/hooks/useLists';
import { useTags } from '@/lib/hooks/useTags';
import { useSidebar } from './SidebarContext';
import {
  IconToday,
  IconWeek,
  IconInbox,
  IconPlus,
  IconHash,
  IconCrown,
  IconChevronRight,
  IconCheckCircle,
} from '@/components/icons';

const smartLists = [
  { href: '/app/today', label: 'Today', Icon: IconToday },
  { href: '/app/upcoming', label: 'Next 7 Days', Icon: IconWeek },
  { href: '/app', label: 'Inbox', Icon: IconInbox },
];

export function Sidebar() {
  const { collapsed } = useSidebar();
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

  if (collapsed) return null;

  return (
    <aside
      className="hidden md:flex md:flex-col shrink-0 border-r"
      style={{ width: 'var(--sidebar-width)', background: 'var(--sidebar-bg)', borderColor: 'var(--border)' }}
    >
      <nav className="flex-1 overflow-y-auto px-2.5 pt-3 pb-2 space-y-5">
        <div className="space-y-0.5">
          {smartLists.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-sm hover:bg-[var(--surface-hover)]"
              style={{
                color: 'var(--foreground)',
                background: isActive(href) ? 'var(--surface-active)' : undefined,
              }}
            >
              <Icon size={20} style={{ color: 'var(--foreground)' }} />
              {label}
            </Link>
          ))}
        </div>

        <div className="space-y-0.5">
          <div className="flex items-center justify-between px-2.5 pb-1">
            <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
              Lists
            </p>
            <button
              type="button"
              onClick={handleAddList}
              aria-label="Add list"
              className="rounded p-0.5 hover:bg-[var(--surface-hover)]"
              style={{ color: 'var(--foreground-muted)' }}
            >
              <IconPlus size={14} />
            </button>
          </div>
          {topLevelLists.map((list) => (
            <div key={list.id}>
              <Link
                href={`/app/list/${list.id}`}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] hover:bg-[var(--surface-hover)]"
                style={isActive(`/app/list/${list.id}`) ? { background: 'var(--surface-active)' } : undefined}
              >
                <ListDot color={list.color} isFolder={list.is_folder} />
                <span className="truncate">{list.name}</span>
              </Link>
              {list.is_folder && (
                <div className="ml-4 border-l pl-2" style={{ borderColor: 'var(--border)' }}>
                  {lists
                    .filter((child) => child.parent_list_id === list.id)
                    .map((child) => (
                      <Link
                        key={child.id}
                        href={`/app/list/${child.id}`}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-1 text-[13.5px] hover:bg-[var(--surface-hover)]"
                        style={
                          isActive(`/app/list/${child.id}`) ? { background: 'var(--surface-active)' } : undefined
                        }
                      >
                        <ListDot color={child.color} isFolder={false} />
                        <span className="truncate">{child.name}</span>
                      </Link>
                    ))}
                </div>
              )}
            </div>
          ))}
          {topLevelLists.length === 0 && (
            <p className="px-2.5 text-xs leading-snug" style={{ color: 'var(--foreground-muted)' }}>
              Organize tasks with lists. Click + to create one.
            </p>
          )}
        </div>

        <div className="space-y-0.5">
          <p className="px-2.5 pb-1 text-xs font-semibold tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
            Filters
          </p>
          <Link
            href="/app/all"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] hover:bg-[var(--surface-hover)]"
            style={isActive('/app/all') ? { background: 'var(--surface-active)' } : undefined}
          >
            <IconCheckCircle size={16} style={{ color: 'var(--foreground-muted)' }} />
            All Tasks
          </Link>
          <Link
            href="/app/completed"
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] hover:bg-[var(--surface-hover)]"
            style={isActive('/app/completed') ? { background: 'var(--surface-active)' } : undefined}
          >
            <IconCheckCircle size={16} style={{ color: 'var(--foreground-muted)' }} />
            Completed
          </Link>
        </div>

        <div className="space-y-0.5">
          <div className="flex items-center justify-between px-2.5 pb-1">
            <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--foreground-muted)' }}>
              Tags
            </p>
            <button
              type="button"
              onClick={handleAddTag}
              aria-label="Add tag"
              className="rounded p-0.5 hover:bg-[var(--surface-hover)]"
              style={{ color: 'var(--foreground-muted)' }}
            >
              <IconPlus size={14} />
            </button>
          </div>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/app/tag/${encodeURIComponent(tag.name)}`}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] hover:bg-[var(--surface-hover)]"
              style={isActive(`/app/tag/${tag.name}`) ? { background: 'var(--surface-active)' } : undefined}
            >
              <IconHash size={14} style={{ color: 'var(--foreground-muted)' }} />
              <span className="truncate">{tag.name}</span>
            </Link>
          ))}
          {tags.length === 0 && (
            <p className="px-2.5 text-xs leading-snug" style={{ color: 'var(--foreground-muted)' }}>
              Categorize tasks with tags. Type &ldquo;#&rdquo; while adding a task to pick one quickly.
            </p>
          )}
        </div>
      </nav>

      <Link
        href="/app/settings"
        className="mx-2.5 mb-3 flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium"
        style={{ background: 'var(--surface-hover)', color: 'var(--color-premium)' }}
      >
        <span className="flex items-center gap-2">
          <IconCrown size={15} />
          Upgrade to Premium
        </span>
        <IconChevronRight size={14} />
      </Link>
    </aside>
  );
}

function ListDot({ color, isFolder }: { color: string | null; isFolder: boolean }) {
  if (isFolder) {
    return (
      <span
        className="flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-[3px] text-[10px]"
        style={{ background: 'var(--surface-active)' }}
        aria-hidden
      >
        ▸
      </span>
    );
  }
  return (
    <span
      className="h-2 w-2 shrink-0 rounded-full"
      style={{ background: color ?? 'var(--foreground-muted)' }}
      aria-hidden
    />
  );
}
