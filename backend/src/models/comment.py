from dataclasses import dataclass
from datetime import datetime

@dataclass
class Comment:
    comment_id : int
    recipe_id : int
    account_id : int
    comment_text : str
    created_at : datetime