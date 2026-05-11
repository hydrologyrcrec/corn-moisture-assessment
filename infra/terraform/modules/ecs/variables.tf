variable "aws_region" {
  type = string
}

variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "ecr_image_uri" {
  type = string
}

variable "api_container_port" {
  type    = number
  default = 8000
}

variable "api_cpu" {
  type    = number
  default = 1024
}

variable "api_memory" {
  type    = number
  default = 2048
}

variable "celery_cpu" {
  type    = number
  default = 2048
}

variable "celery_memory" {
  type    = number
  default = 4096
}

variable "database_url" {
  type      = string
  sensitive = true
}

variable "redis_url" {
  type = string
}

variable "s3_bucket_name" {
  type = string
}

variable "model_s3_key" {
  type = string
}

variable "api_desired_count" {
  type    = number
  default = 1
}

variable "celery_desired_count" {
  type    = number
  default = 1
}

variable "acm_certificate_arn" {
  type = string
}
