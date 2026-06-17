# frozen_string_literal: true

require "test_helper"

class CategoryTest < ActiveSupport::TestCase
  setup do
    @organization = create(:organization)
    @category = create(:category, organization: @organization, name: "Food")
  end

  test "should be valid with valid attributes" do
    assert @category.valid?
  end

  test "should require a name" do
    @category.name = nil
    assert_not @category.valid?
    assert_includes @category.errors[:name], "can't be blank"
  end

  test "should belong to organization" do
    assert_equal @organization, @category.organization
  end

  test "should support nested categories" do
    subcategory = create(:category, organization: @organization, name: "Groceries", parent: @category)
    assert_equal @category, subcategory.parent
    assert_includes @category.subcategories, subcategory
  end
end

