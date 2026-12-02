from PIL import Image, UnidentifiedImageError
from rest_framework import serializers

ALLOWED_IMAGE_FORMATS = {'JPEG', 'PNG', 'WEBP'}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def validate_uploaded_image(uploaded_file):
    """
    Validate uploaded image by inspecting binary image headers with Pillow
    and enforcing maximum size (5 MB), rather than trusting file extensions.
    """
    if uploaded_file.size > MAX_IMAGE_SIZE_BYTES:
        raise serializers.ValidationError(
            'Image file size must not exceed 5 MB.'
        )

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img.verify()
            detected_format = (img.format or '').upper()
    except (UnidentifiedImageError, OSError, ValueError):
        raise serializers.ValidationError(
            'Uploaded file is not a valid image.'
        )
    finally:
        uploaded_file.seek(0)

    if detected_format not in ALLOWED_IMAGE_FORMATS:
        raise serializers.ValidationError(
            'Unsupported image format. Please upload JPEG, PNG, or WebP.'
        )

    return uploaded_file
