import boto3

from src.config import settings


class CognitoService:
    def __init__(self, client=None):
        if client is None:
            client = boto3.client(
                "cognito-idp", region_name=settings.AWS_REGION_NAME
            )
        self.client = client
        self.user_pool_id = settings.COGNITO_USER_POOL_ID

    def _get_username_by_email(self, email: str) -> str:
        response = self.client.list_users(
            UserPoolId=self.user_pool_id,
            Filter=f'email = "{email}"',
            Limit=1,
        )
        users = response.get("Users", [])
        if not users:
            raise ValueError(f"User with email {email} not found")
        return users[0]["Username"]

    def add_user_to_group(self, email: str, group: str) -> None:
        username = self._get_username_by_email(email)
        self.client.admin_add_user_to_group(
            UserPoolId=self.user_pool_id,
            Username=username,
            GroupName=group,
        )

    def remove_user_from_group(self, email: str, group: str) -> None:
        username = self._get_username_by_email(email)
        self.client.admin_remove_user_from_group(
            UserPoolId=self.user_pool_id,
            Username=username,
            GroupName=group,
        )
