variable "aws_region" {
  type = string
}

variable "project_name" {
  type = string
}

variable "allowed_security_group_ids" {
  type = list(string)
}

variable "redis_node_type" {
  type    = string
  default = "cache.t4g.micro"
}
