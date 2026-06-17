# frozen_string_literal: true

FactoryBot.define do
  factory :recurring_expense do
    name { "MyString" }
    amount { "9.99" }
    category { nil }
    frequency { "MyString" }
    start_date { "2026-06-09" }
    end_date { "2026-06-09" }
    active { false }
    organization { nil }
  end
end
