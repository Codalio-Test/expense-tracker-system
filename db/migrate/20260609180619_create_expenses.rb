class CreateExpenses < ActiveRecord::Migration[8.0]
  def change
    create_table :expenses do |t|
      t.decimal :amount, precision: 10, scale: 2, null: false
      t.date :date, null: false
      t.references :category, null: false, foreign_key: true
      t.text :notes
      t.boolean :recurring, default: false, null: false
      t.boolean :business, default: false, null: false
      t.string :account, default: "Cash", null: false
      t.references :organization, null: false, foreign_key: true
      t.references :recurring_expense, null: true
      t.datetime :deleted_at

      t.timestamps
    end

    add_index :expenses, :deleted_at
  end
end
