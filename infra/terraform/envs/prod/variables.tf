variable "aws_region" {
  type = string
}

variable "project_name" {
  type = string
}

variable "az1" {
  type = string
}

variable "az2" {
  type = string
}

variable "db_name" {
  type = string
}

variable "db_username" {
  type = string
}

variable "db_password" {
  type      = string
  sensitive = true
}

variable "app_security_group_id" {
  type = string
}

variable "ec2_key_name" {
  type = string
}
