exports.up = function(knex) {
  return knex.schema.createTable('profiles', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.text('bio');
    table.string('company_name');
    table.string('position');
    table.string('website');
    table.string('location');
    table.json('social_links').defaultTo('{}');
    table.json('skills').defaultTo('[]');
    table.string('experience_level');
    table.decimal('hourly_rate', 10, 2);
    table.string('currency').defaultTo('RUB');
    table.json('portfolio').defaultTo('[]');
    table.json('certifications').defaultTo('[]');
    table.json('education').defaultTo('[]');
    table.integer('completed_orders').defaultTo(0);
    table.decimal('total_earned', 12, 2).defaultTo(0);
    table.decimal('rating', 3, 2).defaultTo(0);
    table.integer('review_count').defaultTo(0);
    table.boolean('verified').defaultTo(false);
    table.timestamp('verification_date');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('profiles');
};
