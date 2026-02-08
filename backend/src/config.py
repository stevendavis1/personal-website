from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    COGNITO_USER_POOL_ID: str = ""
    COGNITO_CLIENT_ID: str = ""
    DYNAMODB_TABLE_NAME: str = "personal-website-feedback"
    AWS_REGION_NAME: str = "us-east-1"
    ENVIRONMENT: str = "development"

    model_config = {"env_file": ".env"}


settings = Settings()
