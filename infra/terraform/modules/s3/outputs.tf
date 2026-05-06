output "uploads_bucket_name" {
  value = aws_s3_bucket.uploads.bucket
}

output "uploads_bucket_arn" {
  value = aws_s3_bucket.uploads.arn
}

output "backend_s3_uploads_policy_arn" {
  value = aws_iam_policy.backend_s3_uploads.arn
}
