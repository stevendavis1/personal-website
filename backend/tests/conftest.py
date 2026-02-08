import os
from unittest.mock import patch

import boto3
import pytest
from fastapi.testclient import TestClient
from moto import mock_aws

os.environ["COGNITO_USER_POOL_ID"] = "us-east-1_test"
os.environ["COGNITO_CLIENT_ID"] = "testclientid"
os.environ["DYNAMODB_TABLE_NAME"] = "personal-website-feedback"
os.environ["AWS_REGION_NAME"] = "us-east-1"
os.environ["ENVIRONMENT"] = "test"
os.environ["AWS_ACCESS_KEY_ID"] = "testing"
os.environ["AWS_SECRET_ACCESS_KEY"] = "testing"
os.environ["AWS_SECURITY_TOKEN"] = "testing"
os.environ["AWS_SESSION_TOKEN"] = "testing"
os.environ["AWS_DEFAULT_REGION"] = "us-east-1"


@pytest.fixture
def dynamodb_table():
    with mock_aws():
        resource = boto3.resource("dynamodb", region_name="us-east-1")
        table = resource.create_table(
            TableName="personal-website-feedback",
            KeySchema=[{"AttributeName": "id", "KeyType": "HASH"}],
            AttributeDefinitions=[
                {"AttributeName": "id", "AttributeType": "S"},
                {"AttributeName": "pk", "AttributeType": "S"},
                {"AttributeName": "createdAt", "AttributeType": "S"},
            ],
            GlobalSecondaryIndexes=[
                {
                    "IndexName": "created-at-index",
                    "KeySchema": [
                        {"AttributeName": "pk", "KeyType": "HASH"},
                        {"AttributeName": "createdAt", "KeyType": "RANGE"},
                    ],
                    "Projection": {"ProjectionType": "ALL"},
                }
            ],
            BillingMode="PAY_PER_REQUEST",
        )
        table.wait_until_exists()
        yield resource


@pytest.fixture
def cognito_setup():
    with mock_aws():
        client = boto3.client("cognito-idp", region_name="us-east-1")
        pool = client.create_user_pool(
            PoolName="test-pool",
            UsernameAttributes=["email"],
        )
        pool_id = pool["UserPool"]["Id"]
        os.environ["COGNITO_USER_POOL_ID"] = pool_id

        pool_client = client.create_user_pool_client(
            UserPoolId=pool_id,
            ClientName="web-client",
            GenerateSecret=False,
        )
        os.environ["COGNITO_CLIENT_ID"] = pool_client["UserPoolClient"]["ClientId"]

        client.create_group(
            GroupName="admin",
            UserPoolId=pool_id,
        )
        client.create_group(
            GroupName="feedback-viewer",
            UserPoolId=pool_id,
        )

        # Create test users
        client.admin_create_user(
            UserPoolId=pool_id,
            Username="admin@test.com",
            UserAttributes=[
                {"Name": "email", "Value": "admin@test.com"},
                {"Name": "email_verified", "Value": "true"},
            ],
            MessageAction="SUPPRESS",
        )
        client.admin_add_user_to_group(
            UserPoolId=pool_id,
            Username="admin@test.com",
            GroupName="admin",
        )

        client.admin_create_user(
            UserPoolId=pool_id,
            Username="viewer@test.com",
            UserAttributes=[
                {"Name": "email", "Value": "viewer@test.com"},
                {"Name": "email_verified", "Value": "true"},
            ],
            MessageAction="SUPPRESS",
        )
        client.admin_add_user_to_group(
            UserPoolId=pool_id,
            Username="viewer@test.com",
            GroupName="feedback-viewer",
        )

        yield {"client": client, "pool_id": pool_id}

        os.environ["COGNITO_USER_POOL_ID"] = "us-east-1_test"
        os.environ["COGNITO_CLIENT_ID"] = "testclientid"


def _make_mock_verify(sub, email, groups):
    def mock_verify(token):
        return {
            "sub": sub,
            "email": email,
            "cognito:groups": groups,
            "token_use": "id",
        }

    return mock_verify


@pytest.fixture
def admin_client(dynamodb_table):
    with patch(
        "src.middleware.auth.verify_token",
        side_effect=_make_mock_verify(
            "admin-sub", "admin@test.com", ["admin"]
        ),
    ), patch(
        "src.routes.feedback.get_feedback_service",
        return_value=_make_feedback_service(dynamodb_table),
    ):
        from src.main import app

        yield TestClient(app)


@pytest.fixture
def viewer_client(dynamodb_table):
    with patch(
        "src.middleware.auth.verify_token",
        side_effect=_make_mock_verify(
            "viewer-sub", "viewer@test.com", ["feedback-viewer"]
        ),
    ), patch(
        "src.routes.feedback.get_feedback_service",
        return_value=_make_feedback_service(dynamodb_table),
    ):
        from src.main import app

        yield TestClient(app)


@pytest.fixture
def anon_client(dynamodb_table):
    with patch(
        "src.routes.feedback.get_feedback_service",
        return_value=_make_feedback_service(dynamodb_table),
    ):
        from src.main import app

        yield TestClient(app)


@pytest.fixture
def regular_user_client(dynamodb_table):
    with patch(
        "src.middleware.auth.verify_token",
        side_effect=_make_mock_verify(
            "user-sub", "user@test.com", []
        ),
    ), patch(
        "src.routes.feedback.get_feedback_service",
        return_value=_make_feedback_service(dynamodb_table),
    ):
        from src.main import app

        yield TestClient(app)


def _make_feedback_service(dynamodb_resource):
    from src.services.dynamodb import FeedbackService

    return FeedbackService(
        table_name="personal-website-feedback", resource=dynamodb_resource
    )


@pytest.fixture
def admin_cognito_client(cognito_setup):
    with patch(
        "src.middleware.auth.verify_token",
        side_effect=_make_mock_verify(
            "admin-sub", "admin@test.com", ["admin"]
        ),
    ), patch(
        "src.routes.admin.get_cognito_service",
        return_value=_make_cognito_service(cognito_setup),
    ):
        from src.main import app

        yield TestClient(app)


@pytest.fixture
def nonadmin_cognito_client(cognito_setup):
    with patch(
        "src.middleware.auth.verify_token",
        side_effect=_make_mock_verify(
            "viewer-sub", "viewer@test.com", ["feedback-viewer"]
        ),
    ), patch(
        "src.routes.admin.get_cognito_service",
        return_value=_make_cognito_service(cognito_setup),
    ):
        from src.main import app

        yield TestClient(app)


def _make_cognito_service(cognito_setup):
    from src.services.cognito import CognitoService

    return CognitoService(client=cognito_setup["client"])
