# INTERVIEWER-ANNOTATION-START
# [CL-01 · T1 · security] Receipts bucket is public for read and write; public-access block disabled.
#     Look near: Principal = "*"
# [CL-02 · T1 · security] The webhook Lambda runs with full admin rights.
#     Look near: AdministratorAccess
# [CL-03 · T1 · security] Function URL open to the internet with no auth; the only possible guard (signature check) is missing.
#     Look near: authorization_type = "NONE"
# [CL-05 · T2 · reliability] 3-second timeout, no dead-letter queue, no concurrency limit; asynchronous retries will deliver the same event repeatedly.
#     Look near: timeout       = 3
# [CL-06 · T2 · reliability] Database is internet-facing, unencrypted, single-AZ, with no backups and skip_final_snapshot.
#     Look near: publicly_accessible     = true
# [CL-08 · T3 · reliability] Each Lambda invocation opens its own database connection to a public RDS endpoint: a traffic spike exhausts connections; no pooling or proxy.
#     Look near: DATABASE_URL = "postgres://app:
# [DSO-09 · T2 · security] A real-looking default database password in code; secrets embedded in Lambda environment variables (and therefore in Terraform state).
#     Look near: default = "changeme123"
# INTERVIEWER-ANNOTATION-END
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "ap-southeast-1"
}

variable "db_password" {
  type    = string
  default = "changeme123"
}

# Receipts are generated per booking and linked from confirmation emails.
resource "aws_s3_bucket" "receipts" {
  bucket = "slotbook-receipts"
}

resource "aws_s3_bucket_public_access_block" "receipts" {
  bucket                  = aws_s3_bucket.receipts.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_policy" "receipts" {
  bucket = aws_s3_bucket.receipts.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = "*"
      Action    = ["s3:GetObject", "s3:PutObject"]
      Resource  = "${aws_s3_bucket.receipts.arn}/*"
    }]
  })
}

resource "aws_iam_role" "webhook" {
  name = "slotbook-webhook"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "webhook_admin" {
  role       = aws_iam_role.webhook.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"
}

# Receives payment provider webhooks and confirms bookings.
resource "aws_lambda_function" "webhook" {
  function_name = "slotbook-webhook"
  role          = aws_iam_role.webhook.arn
  package_type  = "Image"
  image_uri     = "123456789012.dkr.ecr.ap-southeast-1.amazonaws.com/slotbook:latest"
  timeout       = 3
  memory_size   = 128

  environment {
    variables = {
      DATABASE_URL = "postgres://app:${var.db_password}@${aws_db_instance.main.address}:5432/slotbook"
      JWT_SECRET   = "slotbook-prod-secret-2024"
    }
  }
}

resource "aws_lambda_function_url" "webhook" {
  function_name      = aws_lambda_function.webhook.function_name
  authorization_type = "NONE"
}

resource "aws_db_instance" "main" {
  identifier              = "slotbook"
  engine                  = "postgres"
  instance_class          = "db.t3.micro"
  allocated_storage       = 20
  username                = "app"
  password                = var.db_password
  publicly_accessible     = true
  storage_encrypted       = false
  multi_az                = false
  backup_retention_period = 0
  skip_final_snapshot     = true
}
