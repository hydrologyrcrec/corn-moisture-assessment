output "backend_instance_id" {
  value = aws_instance.backend.id
}

output "backend_public_ip" {
  value = aws_eip.backend.public_ip
}

output "backend_domain" {
  value = var.domain_name
}

output "ssh_command" {
  value = "ssh -i ~/Downloads/cma-kp.pem ec2-user@${aws_eip.backend.public_ip}"
}