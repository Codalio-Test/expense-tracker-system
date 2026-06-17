# frozen_string_literal: true

FactoryBot.define do
  factory :expense do
    amount { "9.99" }
    date { "2026-06-09" }
    category { nil }
    notes { "MyText" }
    recurring { false }
    business { false }
    account { "MyString" }
    organization { nil }
  end
end
