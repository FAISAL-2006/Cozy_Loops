output "aws_account_id" {
  value = data.aws_caller_identity.current.account_id
}

output "aws_region" {
  value = var.aws_region
}

output "availability_zones" {
  value = data.aws_availability_zones.available.names
}