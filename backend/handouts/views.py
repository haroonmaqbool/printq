# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Shared handouts: list/search, upload, download and delete (uploader only).

from django.http import FileResponse, Http404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Handout
from .serializers import HandoutSerializer


class HandoutViewSet(viewsets.ModelViewSet):
    serializer_class = HandoutSerializer
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        handouts = Handout.objects.select_related("uploaded_by")
        course = self.request.query_params.get("course", "").strip()
        if course:
            handouts = handouts.filter(course_code__icontains=course)
        return handouts

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    def destroy(self, request, *args, **kwargs):
        handout = self.get_object()
        if handout.uploaded_by != request.user:
            raise PermissionDenied("Only the uploader can delete this handout.")
        if handout.orders.filter(status__in=["pending", "printing", "ready"]).exists():
            return Response(
                {"detail": "This handout still has orders waiting to be printed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        handout.file.delete(save=False)  # remove the PDF from disk
        handout.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["get"])
    def file(self, request, pk=None):
        handout = self.get_object()
        try:
            file = handout.file.open("rb")
        except FileNotFoundError:
            raise Http404("The file for this handout is missing.")
        return FileResponse(file, as_attachment=True, filename=f"{handout.course_code}.pdf")
