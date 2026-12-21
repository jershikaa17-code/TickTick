import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable('notifications', {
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
    task_id: {
      type: 'uuid',
      references: 'tasks',
      onDelete: 'CASCADE',
    },
    type: { type: 'text', notNull: true },
    title: { type: 'text', notNull: true },
    body: { type: 'text' },
    read_at: { type: 'timestamptz' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('notifications', ['user_id', 'created_at']);
  // Partial index: only unread rows are ever scanned for the unread-count
  // badge, so there is no value in indexing the (usually larger) read set.
  pgm.createIndex('notifications', 'user_id', {
    name: 'notifications_user_id_unread_idx',
    where: 'read_at IS NULL',
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('notifications');
}
