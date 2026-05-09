terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

data "terraform_remote_state" "rds" {
  backend = "local"

  config = {
    path = "../rds/terraform.tfstate"
  }
}

provider "aws" {
  region = var.aws_region
}

# -------------------------
# ElastiCache Subnet Group
# -------------------------

resource "aws_elasticache_subnet_group" "redis" {
  name       = "${var.project_name}-redis-subnet-group"
  subnet_ids = data.terraform_remote_state.rds.outputs.private_subnet_ids
}

# -------------------------
# Security Group
# -------------------------

resource "aws_security_group" "redis" {
  name        = "${var.project_name}-redis-sg"
  description = "Redis security group"
  vpc_id      = data.terraform_remote_state.rds.outputs.vpc_id

  ingress {
    description     = "Redis access from ECS tasks"
    from_port       = 6379
    to_port         = 6379
    protocol        = "tcp"
    security_groups = var.allowed_security_group_ids
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# -------------------------
# ElastiCache Redis
# -------------------------

resource "aws_elasticache_replication_group" "redis" {
  replication_group_id = "${var.project_name}-redis"

  description = "Redis for Corn Moisture Assessment"

  engine         = "redis"
  engine_version = "7.1"
  node_type      = var.redis_node_type
  port           = 6379

  num_cache_clusters = 1

  subnet_group_name  = aws_elasticache_subnet_group.redis.name
  security_group_ids = [aws_security_group.redis.id]

  automatic_failover_enabled = false
  multi_az_enabled           = false

  at_rest_encryption_enabled = true
  transit_encryption_enabled = false

  auto_minor_version_upgrade = true

  apply_immediately = true
}
