variable "project_name" {
  type = string
}

variable "vpc_cidr" {
  type    = string
  default = "10.1.0.0/16"
}

variable "private_db_subnet_a_cidr" {
  type    = string
  default = "10.1.11.0/24"
}

variable "private_db_subnet_b_cidr" {
  type    = string
  default = "10.1.12.0/24"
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

variable "db_instance_class" {
  type    = string
  default = "db.t4g.micro"
}

variable "allocated_storage" {
  type    = number
  default = 20
}

variable "max_allocated_storage" {
  type    = number
  default = 100
}

variable "allowed_app_security_group_ids" {
  type    = list(string)
  default = []
}

variable "ec2_key_name" {
  type = string
}
