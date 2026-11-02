
#!/usr/bin/env python3

import secrets
from pathlib import Path

#get the workspace top level
ROOT_DIR = Path(__file__).resolve().parent.parent

#helper to generate secrets
def generate_secret():
    return secrets.token_hex(32)


def write_env(path: Path, content: str):
    path.write_text(content, encoding="utf-8")
    print(f"Generated {path.relative_to(ROOT_DIR)}")


#--generate secrets--

# Root
postgres_password = generate_secret()

# Backend
login_dummy_hash = generate_secret()
login_secret_key = generate_secret()

#--write to files--

# Write the root level env
write_env(ROOT_DIR/".env",
    f"""# Generated development environment

POSTGRES_PASSWORD={postgres_password}
DATABASE_URL=postgresql://postgres:{postgres_password}@db:5432/thatsawrap
"""
)

# Write the backend env
write_env(ROOT_DIR/"backend"/".env",
    f"""# Generated development environment

LOGIN_DUMMY_HASH={login_dummy_hash}
LOGIN_SECRET_KEY={login_secret_key}
"""
)

#Write the frontend env (added for consistency, not currently required.)
write_env(ROOT_DIR/"frontend"/".env",
    f"""# Generated development environment

VITE_USE_STUB_BACKEND=false
"""

)

print("Development environment generated.")
