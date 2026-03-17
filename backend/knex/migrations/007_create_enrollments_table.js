exports.up = function(knex) {
  return knex.schema.createTable('enrollments', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.uuid('course_id').references('id').inTable('courses').onDelete('CASCADE');
    table.enum('status', ['enrolled', 'in_progress', 'completed', 'failed']).defaultTo('enrolled');
    table.decimal('progress', 5, 2).defaultTo(0);
    table.json('completed_lessons').defaultTo('[]');
    table.json('quiz_results').defaultTo('{}');
    table.decimal('final_score', 5, 2);
    table.timestamp('started_at').defaultTo(knex.fn.now());
    table.timestamp('completed_at');
    table.timestamp('last_accessed_at').defaultTo(knex.fn.now());
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('enrollments');
};
