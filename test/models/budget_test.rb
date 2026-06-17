# frozen_string_literal: true

require "test_helper"

class BudgetTest < ActiveSupport::TestCase
  setup do
    @organization = create(:organization)
    @category = create(:category, organization: @organization, name: "Entertainment")
    @budget = create(:budget, organization: @organization, category: @category, limit_amount: 200.0, threshold: 80, period: "monthly")
  end

  test "should be valid with valid attributes" do
    assert @budget.valid?
  end

  test "should require limit_amount greater than 0" do
    @budget.limit_amount = 0
    assert_not @budget.valid?
  end

  test "should require threshold between 0 and 100" do
    @budget.threshold = -5
    assert_not @budget.valid?
    @budget.threshold = 105
    assert_not @budget.valid?
    @budget.threshold = 85
    assert @budget.valid?
  end

  test "should require a valid period" do
    @budget.period = "weekly"
    assert_not @budget.valid?
    @budget.period = "yearly"
    assert @budget.valid?
  end
end

