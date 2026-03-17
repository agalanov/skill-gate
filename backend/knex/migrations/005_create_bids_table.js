exports.up = function(knex) {
  return knex.schema.createTable('bids', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('order_id').references('id').inTable('orders').onDelete('CASCADE');
    table.uuid('freelancer_id').references('id').inTable('users').onDelete('CASCADE');
    table.decimal('price', 12, 2).notNullable();
    table.string('currency').defaultTo('RUB');
    table.text('proposal');
    table.integer('estimated_days');
    table.json('attachments').defaultTo('[]');
    table.enum('status', ['pending', 'accepted', 'rejected', 'withdrawn']).defaultTo('pending');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('bids');
};
