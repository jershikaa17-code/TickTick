import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumns('lists', {
    parent_list_id: {
      type: 'uuid',
      references: 'lists',
      onDelete: 'CASCADE',
    },
    is_folder: { type: 'boolean', notNull: true, default: false },
  });

  pgm.createIndex('lists', 'parent_list_id');

  pgm.createTable('tags', {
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
    name: { type: 'text', notNull: true },
    color: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.addConstraint('tags', 'tags_user_id_name_unique', {
    unique: ['user_id', 'name'],
  });

  pgm.createTable('task_tags', {
    task_id: {
      type: 'uuid',
      notNull: true,
      references: 'tasks',
      onDelete: 'CASCADE',
    },
    tag_id: {
      type: 'uuid',
      notNull: true,
      references: 'tags',
      onDelete: 'CASCADE',
    },
  });

  pgm.addConstraint('task_tags', 'task_tags_pkey', {
    primaryKey: ['task_id', 'tag_id'],
  });

  pgm.createIndex('task_tags', 'tag_id');
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('task_tags');
  pgm.dropTable('tags');
  pgm.dropColumns('lists', ['parent_list_id', 'is_folder']);
}
