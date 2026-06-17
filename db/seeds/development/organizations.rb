# frozen_string_literal: true

require_relative "users"

Organization.find_or_create_by(name: "Rhino")
Role.find_or_create_by(name: "admin")
Role.find_or_create_by(name: "user")

UsersRole.find_or_create_by(user: User.find_by(email: "test@example.com"), role: Role.find_by(name: "admin"), organization: Organization.first)

standard_user = User.find_or_create_by(email: "user@example.com") do |u|
  u.password = "password"
  u.confirmed_at = DateTime.now
end

UsersRole.find_or_create_by(user: standard_user, role: Role.find_by(name: "user"), organization: Organization.first)
