class CreateCategories < ActiveRecord::Migration[8.0]
  def change
    create_table :categories do |t|
      t.string :name, null: false
      t.integer :parent_id
      t.string :color, default: "#14B8A6"
      t.text :description
      t.boolean :business_only, default: false, null: false
      t.boolean :active, default: true, null: false
      t.references :organization, null: false, foreign_key: true
      t.datetime :deleted_at

      t.timestamps
    end

    add_index :categories, :parent_id
    add_index :categories, :deleted_at
  end
end
