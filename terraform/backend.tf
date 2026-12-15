terraform {
  backend "s3" {
    bucket       = "cozy-loops-tfstate-753523293777"
    key          = "lab/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}