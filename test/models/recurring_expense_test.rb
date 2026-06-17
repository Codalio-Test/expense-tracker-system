# frozen_string_literal: true

require "test_helper"

class RecurringExpenseTest < ActiveSupport::TestCase
  setup do
    @organization = create(:organization)
    @category = create(:category, organization: @organization, name: "Utilities")
    @recurring_expense = create(:recurring_expense, organization: @organization, category: @category, name: "Internet", amount: 75.0, frequency: "monthly", start_date: Date.today)
  end

  test "should be valid with valid attributes" do
    assert @recurring_expense.valid?
  end

  test "should require a name" do
    @recurring_expense.name = nil
    assert_not @recurring_expense.valid?
  end

  test "should require amount greater than 0" do
    @recurring_expense.amount = 0
    assert_not @recurring_expense.valid?
  end

  test "should require a valid frequency" do
    @recurring_expense.frequency = "daily"
    assert_not @recurring_expense.valid?
    @recurring_expense.frequency = "monthly"
    assert @recurring_expense.valid?
  end

  test "should require a start_date" do
    @recurring_expense.start_date = nil
    assert_not @recurring_expense.valid?
  end
end

