# frozen_string_literal: true

require "test_helper"

class ExpenseTest < ActiveSupport::TestCase
  include ActiveJob::TestHelper

  setup do
    @organization = create(:organization)
    @user = create(:user)
    @role = Role.find_or_create_by!(name: "user")
    UsersRole.create!(user: @user, organization: @organization, role: @role)
    @category = create(:category, organization: @organization, name: "Food")
    @expense = create(:expense, organization: @organization, category: @category, amount: 50.0, date: Date.today, account: "Credit Card")
  end

  test "should be valid with valid attributes" do
    assert @expense.valid?
  end

  test "should require amount greater than 0" do
    @expense.amount = 0
    assert_not @expense.valid?
    @expense.amount = -10
    assert_not @expense.valid?
  end

  test "should require a date" do
    @expense.date = nil
    assert_not @expense.valid?
  end

  test "should require an account" do
    @expense.account = nil
    assert_not @expense.valid?
  end

  test "should belong to organization and category" do
    assert_equal @organization, @expense.organization
    assert_equal @category, @expense.category
  end

  test "should trigger budget overrun alert when exceeding limit" do
    budget = create(:budget, organization: @organization, category: @category, limit_amount: 100.0, threshold: 80)
    
    # Create another expense that exceeds the limit
    assert_difference "ActivityNotification::Notification.count", 1 do
      perform_enqueued_jobs do
        create(:expense, organization: @organization, category: @category, amount: 60.0, date: Date.today, account: "Credit Card")
      end
    end
  end

  test "should trigger budget approaching alert when exceeding threshold" do
    budget = create(:budget, organization: @organization, category: @category, limit_amount: 100.0, threshold: 80)
    
    # Create another expense that exceeds the threshold (80.0) but not the limit (100.0)
    assert_difference "ActivityNotification::Notification.count", 1 do
      perform_enqueued_jobs do
        create(:expense, organization: @organization, category: @category, amount: 35.0, date: Date.today, account: "Credit Card")
      end
    end
  end
end

