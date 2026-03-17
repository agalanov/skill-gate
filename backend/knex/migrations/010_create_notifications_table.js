exports.up = function(knex) {
  return knex.schema.createTable('notifications', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.string('title').notNullable();
    table.text('message');
    table.enum('type', ['order', 'message', 'payment', 'course', 'system', 'marketing']).defaultTo('system');
    table.json('data').defaultTo('{}');
    table.boolean('read').defaultTo(false);
    table.timestamp('read_at');
    table.boolean('email_sent').defaultTo(false);
    table.boolean('push_sent').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('notifications');
};
