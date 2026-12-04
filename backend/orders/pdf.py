# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# Checks an uploaded file is a real PDF and returns its page count.
# Used by both order uploads and handout uploads.

from pypdf import PdfReader
from rest_framework import serializers

MAX_PDF_SIZE = 10 * 1024 * 1024  # 10 MB


def count_pdf_pages(file):
    if file.size > MAX_PDF_SIZE:
        raise serializers.ValidationError("The file must be 10 MB or smaller.")

    try:
        pages = len(PdfReader(file).pages)
    except Exception:
        # pypdf raises many different errors for broken or fake PDFs
        raise serializers.ValidationError("This file could not be read as a PDF.")
    finally:
        file.seek(0)  # go back to the start so Django can save the file

    if pages == 0:
        raise serializers.ValidationError("This PDF has no pages.")
    return pages
