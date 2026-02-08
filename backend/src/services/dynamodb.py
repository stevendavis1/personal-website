import uuid
from datetime import datetime, timezone
from typing import Optional, List

import boto3

from src.config import settings


class FeedbackService:
    def __init__(self, table_name: Optional[str] = None, resource=None):
        if resource is None:
            resource = boto3.resource("dynamodb", region_name=settings.AWS_REGION_NAME)
        self.table = resource.Table(table_name or settings.DYNAMODB_TABLE_NAME)

    def create_feedback(
        self, message: str, email: Optional[str] = None
    ) -> dict:
        item = {
            "id": str(uuid.uuid4()),
            "pk": "FEEDBACK",
            "message": message,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        if email:
            item["email"] = email

        self.table.put_item(Item=item)
        return item

    def list_feedback(self) -> List[dict]:
        response = self.table.query(
            IndexName="created-at-index",
            KeyConditionExpression="pk = :pk",
            ExpressionAttributeValues={":pk": "FEEDBACK"},
            ScanIndexForward=False,
        )
        return response.get("Items", [])
