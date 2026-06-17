# frozen_string_literal: true

class Expense < ApplicationRecord
  # associations
  belongs_to :category
  belongs_to :organization
  belongs_to :recurring_expense, optional: true

  # rhino
  rhino_owner :organization
  rhino_references [:organization, :category, :recurring_expense]
  rhino_search %i[notes], { category: %i[name] }

  # notifications
  acts_as_notifiable :users,
                     targets: ->(expense, _key) { expense.organization.users },
                     notifiable_path: :frontend_notifiable_path

  # callbacks
  after_save :check_budget_overrun

  # validations
  validates :amount, presence: true, numericality: { greater_than: 0 }
  validates :date, presence: true
  validates :account, presence: true

  def frontend_notifiable_path
    "/expenses/#{id}"
  end

  private
    def check_budget_overrun
      budget = Budget.find_by(organization_id: organization_id, category_id: category_id)
      return unless budget

      limit_amount = budget.limit_amount
      threshold_percent = budget.threshold
      threshold_amount = limit_amount * (threshold_percent / 100.0)

      # Calculate total spent in this category for the current month
      start_date = date.beginning_of_month
      end_date = date.end_of_month
      total_spent = Expense.where(organization_id: organization_id, category_id: category_id, date: start_date..end_date).sum(:amount)

      if total_spent >= limit_amount
        notify_later :users, key: "budget.exceeded", parameters: { category_name: category.name, limit_amount: limit_amount.to_f, total_spent: total_spent.to_f }
      elsif total_spent >= threshold_amount
        notify_later :users, key: "budget.approaching", parameters: { category_name: category.name, limit_amount: limit_amount.to_f, total_spent: total_spent.to_f, threshold: threshold_percent }
      end
    end
end
