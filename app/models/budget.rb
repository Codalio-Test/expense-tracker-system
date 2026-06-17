# frozen_string_literal: true

class Budget < ApplicationRecord
  # associations
  belongs_to :category
  belongs_to :organization

  # rhino
  rhino_owner :organization
  rhino_references [:organization, :category]

  # validations
  validates :limit_amount, presence: true, numericality: { greater_than: 0 }
  validates :threshold, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 100 }
  validates :period, presence: true, inclusion: { in: %w[monthly yearly] }
end
