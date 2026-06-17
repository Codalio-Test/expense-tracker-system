class CreateBudgets < ActiveRecord::Migration[8.0]
  def change
    create_table :budgets do |t|
      t.references :category, null: false, foreign_key: true
      t.decimal :limit_amount, precision: 10, scale: 2, null: false
      t.integer :threshold, default: 80, null: false
      t.boolean :rollover, default: false, null: false
      t.string :period, default: "monthly", null: false
      t.references :organization, null: false, foreign_key: true
      t.datetime :deleted_at

      t.timestamps
    end

    add_index :budgets, :deleted_at
  end
end
