import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createType('task_priority', ['none', 'low', 'medium', 'high']);
  pgm.createType('task_status', ['active', 'completed']);

  pgm.createTable('tasks', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    list_id: {
      type: 'uuid',
      notNull: true,
      references: 'lists',
      onDelete: 'CASCADE',
    },
    title: { type: 'text', notNull: true },
    description: { type: 'text' },
    status: { type: 'task_status', notNull: true, default: 'active' },
    priority: { type: 'task_priority', notNull: true, default: 'none' },
    due_date: { type: 'timestamptz' },
    completed_at: { type: 'timestamptz' },
    sort_order: { type: 'integer', notNull: true, default: 0 },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('tasks', 'user_id');
  pgm.createIndex('tasks', 'list_id');
  pgm.createIndex('tasks', 'due_date');

  pgm.createTrigger('tasks', 'set_tasks_updated_at', {
    when: 'BEFORE',
    operation: 'UPDATE',
    function: 'set_updated_at',
    level: 'ROW',
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('tasks');
  pgm.dropType('task_status');
  pgm.dropType('task_priority');
}
