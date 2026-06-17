class CreateRecurringExpenses < ActiveRecord::Migration[8.0]
  def change
    create_table :recurring_expenses do |t|
      t.string :name, null: false
      t.decimal :amount, precision: 10, scale: 2, null: false
      t.references :category, null: false, foreign_key: true
      t.string :frequency, default: "monthly", null: false
      t.date :start_date, null: false
      t.date :end_date
      t.boolean :active, default: true, null: false
      t.references :organization, null: false, foreign_key: true
      t.datetime :deleted_at

      t.timestamps
    end

    add_index :recurring_expenses, :deleted_at
  end
end
