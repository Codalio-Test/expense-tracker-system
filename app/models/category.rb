# frozen_string_literal: true

class Category < ApplicationRecord
  # associations
  belongs_to :organization
  belongs_to :parent, class_name: "Category", foreign_key: :parent_id, optional: true
  has_many :subcategories, class_name: "Category", foreign_key: :parent_id, dependent: :destroy
  has_many :expenses, dependent: :destroy
  has_many :budgets, dependent: :destroy
  has_many :recurring_expenses, dependent: :destroy

  # rhino
  rhino_owner :organization
  rhino_references [:organization, :parent, :subcategories]
  rhino_search %i[name]

  # validations
  validates :name, presence: true
end
