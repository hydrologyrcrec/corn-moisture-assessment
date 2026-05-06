variable "project_name" {
  type = string
}

variable "environment" {
  type = string
}

variable "frontend_allowed_origins" {
  type = list(string)
}
