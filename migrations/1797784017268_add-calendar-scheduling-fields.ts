import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  // Distinct from due_date: a task can have a due date without being
  // scheduled on the calendar, and a scheduled block can span a specific
  // time range (or be an all-day placement) independent of when it's due.
  pgm.addColumns('tasks', {
    scheduled_start: { type: 'timestamptz' },
    scheduled_end: { type: 'timestamptz' },
    is_all_day: { type: 'boolean', notNull: true, default: false },
  });

  pgm.createIndex('tasks', 'scheduled_start');
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropColumns('tasks', ['scheduled_start', 'scheduled_end', 'is_all_day']);
}
