output "aws_account_id" {
  value = data.aws_caller_identity.current.account_id
}

output "aws_region" {
  value = var.aws_region
}

output "availability_zones" {
  value = data.aws_availability_zones.available.names
}

output "ecr_repository_urls" {
  value = {
    for name, repo in aws_ecr_repository.cozy :
    name => repo.repository_url
  }
}

output "github_publish_role_arn" {
  value = aws_iam_role.github_publish.arn
}