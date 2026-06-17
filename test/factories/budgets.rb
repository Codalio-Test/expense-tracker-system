# frozen_string_literal: true

FactoryBot.define do
  factory :budget do
    category { nil }
    limit_amount { "9.99" }
    threshold { 80 }
    rollover { false }
    period { "monthly" }
    organization { nil }
  end
end
