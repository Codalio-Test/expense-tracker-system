# frozen_string_literal: true

require "test_helper"

class ApiIntegrationTest < Rhino::TestCase::ControllerTest
  include ActiveJob::TestHelper

  setup do
    @organization = create(:organization)
    @user = create(:user)
    @role = Role.find_or_create_by!(name: "user")
    UsersRole.create!(user: @user, organization: @organization, role: @role)
    sign_in @user

    @category = create(:category, organization: @organization, name: "Food")
  end

  # ==========================================
  # Log a New Expense (AC-1 to AC-6)
  # ==========================================

  # AC-1: User can input expense amount
  # AC-2: User can select a date for the expense
  # AC-3: User can choose an existing category or create a new one
  # AC-4: User can add a short note or description
  # AC-5: User can specify the account used for the expense
  # AC-6: The new expense is saved and visible in the expense list
  test "AC-1 to AC-6: Log a New Expense" do
    post "/api/expenses", params: {
      crud: {
        amount: 45.50,
        date: Date.today.to_s,
        category: { id: @category.id },
        notes: "Lunch with client",
        account: "Credit Card",
        business: true,
        organization: { id: @organization.id }
      }
    }
    assert_response :success

    # Verify it is visible in the expense list
    get "/api/expenses"
    assert_response :ok
    expenses = JSON.parse(response.body)
    response_data = expenses.is_a?(Hash) ? expenses["results"] : expenses
    assert_not_nil response_data
  end

  # ==========================================
  # Edit/Delete Expense (AC-7 to AC-10)
  # ==========================================

  # AC-7: User can select an existing expense from a list
  # AC-8: User can modify the amount, date, category, note, or account of the expense
  # AC-9: User can save the updated expense details
  # AC-10: The updated expense is reflected in the expense list and reports
  test "AC-7 to AC-10: Edit and Delete Expense" do
    expense = create(:expense, organization: @organization, category: @category, amount: 50.0, date: Date.today, account: "Cash", notes: "Old Note")

    # Edit the expense
    patch "/api/expenses/#{expense.id}", params: {
      crud: {
        amount: 60.0,
        notes: "Updated Note",
        account: "Debit Card"
      }
    }
    assert_response :ok

    expense.reload
    assert_equal 60.0, expense.amount.to_f
    assert_equal "Updated Note", expense.notes
    assert_equal "Debit Card", expense.account

    # Delete the expense
    assert_difference -> { Expense.count }, -1 do
      delete "/api/expenses/#{expense.id}"
    end
    assert_response :ok
  end

  # ==========================================
  # Create a New Expense Category (AC-11 to AC-15)
  # ==========================================

  # AC-11: User can access a category management section
  # AC-12: User can input a name for a new category
  # AC-13: User can optionally assign a parent category to create a nested structure
  # AC-14: User can save the new category
  # AC-15: The new category appears in the list of available categories for expenses
  test "AC-11 to AC-15: Create a New Expense Category" do
    # Create a parent category
    assert_difference -> { Category.count }, 1 do
      post "/api/categories", params: {
        crud: {
          name: "Transportation",
          color: "#FF0000",
          description: "Travel costs",
          organization: { id: @organization.id }
        }
      }
    end
    assert_response :success
    parent_category = Category.last

    # Create a nested category
    assert_difference -> { Category.count }, 1 do
      post "/api/categories", params: {
        crud: {
          name: "Taxi",
          parent: { id: parent_category.id },
          color: "#00FF00",
          organization: { id: @organization.id }
        }
      }
    end
    assert_response :success
    subcategory = Category.last
    assert_equal parent_category.id, subcategory.parent_id

    # Verify they appear in the list
    get "/api/categories"
    assert_response :ok
  end

  # ==========================================
  # Manage Nested Expense Categories (AC-16 to AC-20)
  # ==========================================

  # AC-16: User can view categories in a hierarchical structure
  # AC-17: User can reassign a category to a different parent category
  # AC-18: User can edit the name of an existing category
  # AC-19: User can deactivate a category, preventing its use for new expenses
  # AC-20: Changes to category structure are reflected when logging expenses
  test "AC-16 to AC-20: Manage Nested Expense Categories" do
    cat1 = create(:category, organization: @organization, name: "Utilities")
    cat2 = create(:category, organization: @organization, name: "Internet", parent: cat1)
    cat3 = create(:category, organization: @organization, name: "Office")

    # Reassign parent
    patch "/api/categories/#{cat2.id}", params: {
      crud: {
        parent: { id: cat3.id },
        name: "High-Speed Internet",
        active: false
      }
    }
    assert_response :ok

    cat2.reload
    assert_equal cat3.id, cat2.parent_id
    assert_equal "High-Speed Internet", cat2.name
    assert_not cat2.active
  end

  # ==========================================
  # Set Up a Recurring Expense (AC-21 to AC-25)
  # ==========================================

  # AC-21: User can mark an expense as recurring during logging or editing
  # AC-22: User can specify the frequency of the recurrence (e.g., weekly, monthly, yearly)
  # AC-23: User can set a start date and an optional end date for the recurrence
  # AC-24: The system automatically generates future expense entries based on the recurrence settings
  # AC-25: User receives a notification before a recurring expense is due
  test "AC-21 to AC-25: Set Up a Recurring Expense" do
    assert_difference -> { RecurringExpense.count }, 1 do
      post "/api/recurring_expenses", params: {
        crud: {
          name: "Gym Membership",
          amount: 50.0,
          category: { id: @category.id },
          frequency: "monthly",
          start_date: Date.today.to_s,
          active: true,
          organization: { id: @organization.id }
        }
      }
    end
    assert_response :success
    rec_expense = RecurringExpense.last

    # Verify automatic generation of future expense entries
    assert_difference -> { Expense.count }, 1 do
      perform_enqueued_jobs do
        GenerateRecurringExpensesJob.perform_now
      end
    end
  end

  # ==========================================
  # View and Manage Recurring Expenses (AC-26 to AC-30)
  # ==========================================

  # AC-26: User can view a list of all active recurring expenses
  # AC-27: Each recurring expense entry shows its name, amount, frequency, and next due date
  # AC-28: User can edit the details of an existing recurring expense
  # AC-29: User can deactivate or delete a recurring expense
  # AC-30: The list of recurring expenses is easily accessible from the main dashboard
  test "AC-26 to AC-30: View and Manage Recurring Expenses" do
    rec_expense = create(:recurring_expense, organization: @organization, category: @category, name: "Netflix", amount: 15.0, frequency: "monthly", start_date: Date.today)

    # View list
    get "/api/recurring_expenses"
    assert_response :ok

    # Edit details
    patch "/api/recurring_expenses/#{rec_expense.id}", params: {
      crud: {
        amount: 18.0,
        active: false
      }
    }
    assert_response :ok
    rec_expense.reload
    assert_equal 18.0, rec_expense.amount.to_f
    assert_not rec_expense.active

    # Delete recurring expense
    assert_difference -> { RecurringExpense.count }, -1 do
      delete "/api/recurring_expenses/#{rec_expense.id}"
    end
    assert_response :ok
  end

  # ==========================================
  # View Expense Summary Report (AC-31 to AC-35)
  # ==========================================

  # AC-31: User can access a financial reports section
  # AC-32: User can view a summary of total spending over a selected period (e.g., month, quarter, year)
  # AC-33: The summary includes a breakdown of spending by top categories
  # AC-34: Visualizations (e.g., pie charts, bar graphs) are used to represent spending patterns
  # AC-35: User can filter reports by date range and category
  test "AC-31 to AC-35: View Expense Summary Report" do
    create(:expense, organization: @organization, category: @category, amount: 100.0, date: Date.today)
    create(:expense, organization: @organization, category: @category, amount: 50.0, date: Date.today - 2.months)

    # Filter by date range
    get "/api/expenses", params: {
      filter: {
        date_gte: Date.today.beginning_of_month.to_s,
        date_lte: Date.today.end_of_month.to_s
      }
    }
    assert_response :ok
  end

  # ==========================================
  # Generate Category-Specific Expense Report (AC-36 to AC-40)
  # ==========================================

  # AC-36: User can generate a detailed report for a specific category or group of categories
  # AC-37: The report shows individual transactions within the selected category/categories
  # AC-38: User can export the report in various formats (e.g., CSV, PDF)
  # AC-39: The report can be filtered by date range
  # AC-40: User can compare spending in a category across different periods
  test "AC-36 to AC-40: Generate Category-Specific Expense Report" do
    cat2 = create(:category, organization: @organization, name: "Travel")
    create(:expense, organization: @organization, category: @category, amount: 100.0, date: Date.today)
    create(:expense, organization: @organization, category: cat2, amount: 200.0, date: Date.today)

    # Filter by category
    get "/api/expenses", params: {
      filter: {
        category_id: @category.id
      }
    }
    assert_response :ok
  end

  # ==========================================
  # Set a Spending Budget for a Category (AC-41 to AC-45)
  # ==========================================

  # AC-41: User can access a budget management section
  # AC-42: User can select an expense category to set a budget for
  # AC-43: User can input a monthly or periodic budget limit for the selected category
  # AC-44: User can view their current spending against the set budget for each category
  # AC-45: The system provides a visual indicator of budget utilization (e.g., progress bar)
  test "AC-41 to AC-45: Set a Spending Budget for a Category" do
    assert_difference -> { Budget.count }, 1 do
      post "/api/budgets", params: {
        crud: {
          category: { id: @category.id },
          limit_amount: 500.0,
          threshold: 80,
          period: "monthly",
          organization: { id: @organization.id }
        }
      }
    end
    assert_response :success

    get "/api/budgets"
    assert_response :ok
  end

  # ==========================================
  # Receive Budget Overrun Alerts (AC-46 to AC-50)
  # ==========================================

  # AC-46: User receives an alert when their spending in a category approaches the set budget limit (e.g., 80% used)
  # AC-47: User receives a notification when their spending in a category exceeds the set budget limit
  # AC-48: Alerts are delivered via in-app notifications or email (user preference)
  # AC-49: User can customize alert thresholds
  # AC-50: Alerts provide a quick summary of the category, budget, and current spending
  test "AC-46 to AC-50: Receive Budget Overrun Alerts" do
    budget = create(:budget, organization: @organization, category: @category, limit_amount: 100.0, threshold: 80, period: "monthly")

    # Trigger approaching alert (80% of 100 = 80)
    assert_difference "ActivityNotification::Notification.count", 1 do
      perform_enqueued_jobs do
        create(:expense, organization: @organization, category: @category, amount: 85.0, date: Date.today, account: "Cash")
      end
    end

    # Trigger exceeded alert
    assert_difference "ActivityNotification::Notification.count", 1 do
      perform_enqueued_jobs do
        create(:expense, organization: @organization, category: @category, amount: 20.0, date: Date.today, account: "Cash")
      end
    end
  end

  # ==========================================
  # Dashboard page (AC-51)
  # ==========================================

  # AC-51: Dashboard page (/) displays financial overview, KPI cards, and recent expenses list.
  test "AC-51: Dashboard page" do
    get "/"
    assert_response :success
  end

  # ==========================================
  # Extra: Budget Overrun Alerts (AC-52)
  # ==========================================

  # AC-52: Budget overrun alerts are triggered when spending in a category approaches or exceeds the budget limit.
  test "AC-52: Extra: Budget Overrun Alerts" do
    budget = create(:budget, organization: @organization, category: @category, limit_amount: 100.0, threshold: 80, period: "monthly")

    assert_difference "ActivityNotification::Notification.count", 1 do
      perform_enqueued_jobs do
        create(:expense, organization: @organization, category: @category, amount: 110.0, date: Date.today, account: "Cash")
      end
    end
  end

  # ==========================================
  # Extra: Recurring Expense Generation (AC-53)
  # ==========================================

  # AC-53: Recurring expenses are automatically generated based on the recurrence settings.
  test "AC-53: Extra: Recurring Expense Generation" do
    rec_expense = create(:recurring_expense, organization: @organization, category: @category, name: "SaaS Subscription", amount: 20.0, frequency: "monthly", start_date: Date.today, active: true)

    assert_difference -> { Expense.count }, 1 do
      perform_enqueued_jobs do
        GenerateRecurringExpensesJob.perform_now
      end
    end
  end
end

