exports.up = function(knex) {
  return knex.schema.createTable('transactions', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.uuid('order_id').references('id').inTable('orders').onDelete('SET NULL');
    table.string('stripe_payment_intent_id');
    table.enum('type', ['deposit', 'withdrawal', 'payment', 'refund', 'fee', 'bonus']).defaultTo('payment');
    table.decimal('amount', 12, 2).notNullable();
    table.string('currency').defaultTo('RUB');
    table.enum('status', ['pending', 'processing', 'completed', 'failed', 'cancelled']).defaultTo('pending');
    table.text('description');
    table.json('metadata').defaultTo('{}');
    table.timestamp('processed_at');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('transactions');
};
