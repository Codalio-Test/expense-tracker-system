# frozen_string_literal: true

FactoryBot.define do
  factory :category do
    name { "MyString" }
    parent_id { 1 }
    color { "MyString" }
    description { "MyText" }
    business_only { false }
    active { false }
    organization { nil }
  end
end
