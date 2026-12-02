from rest_framework.permissions import BasePermission


class IsListingOwner(BasePermission):
    """Allow access only to the user who owns the listing."""

    def has_object_permission(self, request, view, obj):
        return bool(
            request.user
            and request.user.is_authenticated
            and obj.owner_id == request.user.id
        )
