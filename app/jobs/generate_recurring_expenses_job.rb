# frozen_string_literal: true

class GenerateRecurringExpensesJob < ApplicationJob
  queue_as :default

  def perform
    RecurringExpense.where(active: true).find_each do |recurring_expense|
      generate_for(recurring_expense)
    end
  end

  private
    def generate_for(recurring_expense)
      start_date = recurring_expense.start_date
      end_date = recurring_expense.end_date || Date.today
      frequency = recurring_expense.frequency

      # Find the last generated expense date
      last_expense = Expense.where(recurring_expense_id: recurring_expense.id).order(date: :desc).first
      current_date = last_expense ? next_date_after(last_expense.date, frequency) : start_date

      while current_date <= Date.today && current_date <= end_date
        Expense.create!(
          amount: recurring_expense.amount,
          date: current_date,
          category_id: recurring_expense.category_id,
          organization_id: recurring_expense.organization_id,
          notes: "Generated from recurring expense: #{recurring_expense.name}",
          recurring: true,
          recurring_expense_id: recurring_expense.id,
          account: "Cash"
        )
        current_date = next_date_after(current_date, frequency)
      end
    end

    def next_date_after(date, frequency)
      case frequency
      when "weekly"
        date + 1.week
      when "monthly"
        date + 1.month
      when "yearly"
        date + 1.year
      else
        date + 1.month
      end
    end
end
