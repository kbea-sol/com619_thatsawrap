from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field
# Replaces config singleton, see: 
# https://pydantic.dev/docs/validation/latest/concepts/pydantic_settings/

#environment variables should be configured for pipeline & docker as required. 
#Local builds will use the associated env file
#If the default value is passed in, we fail early. This is intended, secrets should always be provided.
class Config(BaseSettings):
    #login settings
    jwt_secret_key : str = Field(validation_alias="LOGIN_SECRET_KEY")
    login_dummy_hash : str = Field(validation_alias="LOGIN_DUMMY_HASH")

    model_config = SettingsConfigDict(
        env_file=".env"
    )


config = Config()

