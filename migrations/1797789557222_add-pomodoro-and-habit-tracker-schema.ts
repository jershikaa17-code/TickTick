import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createType('habit_frequency', ['daily', 'weekly']);

  pgm.createTable('pomodoro_sessions', {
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
      onDelete: 'SET NULL',
    },
    started_at: { type: 'timestamptz', notNull: true },
    ended_at: { type: 'timestamptz' },
    duration_seconds: { type: 'integer' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('pomodoro_sessions', 'user_id');
  pgm.createIndex('pomodoro_sessions', 'task_id');

  pgm.createTable('habits', {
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
    icon: { type: 'text', notNull: true, default: '😊' },
    color: { type: 'text' },
    frequency: { type: 'habit_frequency', notNull: true, default: 'daily' },
    goal_per_period: { type: 'integer', notNull: true, default: 1 },
    section: { type: 'text', notNull: true, default: 'Others' },
    archived: { type: 'boolean', notNull: true, default: false },
    sort_order: { type: 'integer', notNull: true, default: 0 },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.createIndex('habits', 'user_id');

  pgm.createTrigger('habits', 'set_habits_updated_at', {
    when: 'BEFORE',
    operation: 'UPDATE',
    function: 'set_updated_at',
    level: 'ROW',
  });

  pgm.createTable('habit_checkins', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    habit_id: {
      type: 'uuid',
      notNull: true,
      references: 'habits',
      onDelete: 'CASCADE',
    },
    // A calendar date (not a timestamp) — a habit is checked in on a given
    // day regardless of what time zone it was tapped from.
    checkin_date: { type: 'date', notNull: true },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });

  pgm.addConstraint('habit_checkins', 'habit_checkins_habit_date_unique', {
    unique: ['habit_id', 'checkin_date'],
  });

  pgm.createIndex('habit_checkins', 'habit_id');
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('habit_checkins');
  pgm.dropTable('habits');
  pgm.dropTable('pomodoro_sessions');
  pgm.dropType('habit_frequency');
}
