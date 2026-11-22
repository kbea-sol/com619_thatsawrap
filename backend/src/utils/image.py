from io import BytesIO
from PIL import Image, UnidentifiedImageError

#ensure a given image is of JPEG format.
def validate_jpeg(image_blob : bytes) -> bool:
    #5mb max
    MAX_AVATAR_SIZE = 5 * 1024 * 1024

    #verify image and does not exceed max length
    if not image_blob or len(image_blob) > MAX_AVATAR_SIZE:
        return False
    
    try:
        with Image.open(BytesIO(image_blob)) as image:
            #verify image is correct format
            if image.format != "JPEG":
                return False

            #verify image is ok
            image.verify()

        #and return success
        return True

    except (UnidentifiedImageError, OSError):
        return False