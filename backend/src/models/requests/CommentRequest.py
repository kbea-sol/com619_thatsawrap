from pydantic import BaseModel

class CommentRequest(BaseModel):
    comment_text: str