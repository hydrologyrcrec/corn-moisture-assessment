
output "ecs_cluster_name" {
  value = aws_ecs_cluster.this.name
}

output "ecs_task_security_group_id" {
  value = aws_security_group.ecs_tasks.id
}

output "api_alb_dns_name" {
  value = aws_lb.api.dns_name
}

output "api_url" {
  value = "http://${aws_lb.api.dns_name}"
}
