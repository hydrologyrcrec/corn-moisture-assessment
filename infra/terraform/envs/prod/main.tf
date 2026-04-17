provider "aws" {
  region = var.aws_region
}

module "rds" {
  source = "../../modules/rds"

  project_name          = var.project_name
  az1                   = var.az1
  az2                   = var.az2
  db_name               = var.db_name
  db_username           = var.db_username
  db_password           = var.db_password
  db_instance_class     = "db.t4g.micro"
  allocated_storage     = 20
  max_allocated_storage = 100
  ec2_key_name          = "cma-kp"

  # Replace with your ECS/EC2 app SG later
  # allowed_app_security_group_ids = [var.app_security_group_id]
}
