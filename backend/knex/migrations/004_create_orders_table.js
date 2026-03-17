exports.up = function(knex) {
  return knex.schema.createTable('orders', function(table) {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('customer_id').references('id').inTable('users').onDelete('CASCADE');
    table.uuid('freelancer_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('curator_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('category_id').references('id').inTable('categories').onDelete('SET NULL');
    table.string('title').notNullable();
    table.text('description').notNullable();
    table.json('requirements').defaultTo('{}');
    table.json('attachments').defaultTo('[]');
    table.enum('status', ['draft', 'published', 'bidding', 'in_progress', 'review', 'completed', 'cancelled', 'disputed']).defaultTo('draft');
    table.enum('priority', ['low', 'medium', 'high', 'urgent']).defaultTo('medium');
    table.decimal('budget_min', 12, 2);
    table.decimal('budget_max', 12, 2);
    table.decimal('final_price', 12, 2);
    table.string('currency').defaultTo('RUB');
    table.timestamp('deadline');
    table.timestamp('started_at');
    table.timestamp('completed_at');
    table.integer('bids_count').defaultTo(0);
    table.text('customer_review');
    table.integer('customer_rating');
    table.text('freelancer_review');
    table.integer('freelancer_rating');
    table.decimal('platform_fee', 10, 2);
    table.decimal('curator_fee', 10, 2);
    table.text('dispute_reason');
    table.json('dispute_details').defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('orders');
};
