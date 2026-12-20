import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  // --- Recurrence (fields live directly on tasks) ---
  pgm.addColumns('tasks', {
    // Simplified RRULE subset, e.g. "FREQ=DAILY;INTERVAL=1" or
    // "FREQ=WEEKLY;INTERVAL=2". Null means the task does not recur.
    recurrence_rule: { type: 'text' },
    // Traces a generated occurrence back to the task it was spawned from,
    // so a whole series can be found/edited/deleted together later.
    recurrence_parent_id: {
      type: 'uuid',
      references: 'tasks',
      onDelete: 'SET NULL',
    },
  });

  pgm.createIndex('tasks', 'recurrence_parent_id');

  // --- Subtasks / checklist items ---
  pgm.createTable('subtasks', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    task_id: {
      type: 'uuid',
      notNull: true,
      references: 'tasks',
      onDelete: 'CASCADE',
    },
    title: { type: 'text', notNull: true },
    is_completed: { type: 'boolean', notNull: true, default: false },
    sort_order: { type: 'integer', notNull: true, default: 0 },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('subtasks', 'task_id');

  pgm.createTrigger('subtasks', 'set_subtasks_updated_at', {
    when: 'BEFORE',
    operation: 'UPDATE',
    function: 'set_updated_at',
    level: 'ROW',
  });

  // --- Reminders ---
  pgm.createTable('reminders', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    task_id: {
      type: 'uuid',
      notNull: true,
      references: 'tasks',
      onDelete: 'CASCADE',
    },
    remind_at: { type: 'timestamptz', notNull: true },
    delivered_at: { type: 'timestamptz' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('reminders', 'task_id');
  // Used by the reminder-delivery worker to efficiently find due, undelivered reminders.
  pgm.createIndex('reminders', ['remind_at'], {
    where: 'delivered_at IS NULL',
    name: 'reminders_pending_remind_at_index',
  });

  // --- Attachments ---
  pgm.createTable('attachments', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    task_id: {
      type: 'uuid',
      notNull: true,
      references: 'tasks',
      onDelete: 'CASCADE',
    },
    user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    filename: { type: 'text', notNull: true },
    storage_key: { type: 'text', notNull: true, unique: true },
    content_type: { type: 'text', notNull: true },
    size_bytes: { type: 'integer', notNull: true },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('attachments', 'task_id');
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('attachments');
  pgm.dropTable('reminders');
  pgm.dropTable('subtasks');
  pgm.dropColumns('tasks', ['recurrence_rule', 'recurrence_parent_id']);
}
