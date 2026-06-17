# frozen_string_literal: true

class RecurringExpense < ApplicationRecord
  # associations
  belongs_to :category
  belongs_to :organization

  # rhino
  rhino_owner :organization
  rhino_references [:organization, :category]
  rhino_search %i[name], { category: %i[name] }

  # validations
  validates :name, presence: true
  validates :amount, presence: true, numericality: { greater_than: 0 }
  validates :frequency, presence: true, inclusion: { in: %w[weekly monthly yearly] }
  validates :start_date, presence: true
end
