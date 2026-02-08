# ── DynamoDB Table ──

resource "aws_dynamodb_table" "feedback" {
  name         = "personal-website-feedback"
  billing_mode = "PAY_PER_REQUEST"

  hash_key = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "pk"
    type = "S"
  }

  attribute {
    name = "createdAt"
    type = "S"
  }

  global_secondary_index {
    name            = "created-at-index"
    hash_key        = "pk"
    range_key       = "createdAt"
    projection_type = "ALL"
  }
}
