exports.up = function(knex) {
  return knex.schema.createTable('courses', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('title').notNullable();
    table.text('description');
    table.enum('type', ['basic', 'specialized']).defaultTo('basic');
    table.uuid('category_id').references('id').inTable('categories').onDelete('SET NULL');
    table.decimal('price', 10, 2).defaultTo(0);
    table.string('currency').defaultTo('RUB');
    table.integer('duration_hours');
    table.json('lessons').defaultTo('[]');
    table.json('quiz_questions').defaultTo('[]');
    table.decimal('passing_score', 5, 2).defaultTo(70);
    table.boolean('required').defaultTo(false);
    table.boolean('active').defaultTo(true);
    table.integer('sort_order').defaultTo(0);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('courses');
};
