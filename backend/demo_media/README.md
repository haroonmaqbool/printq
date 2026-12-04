# Demo PDFs

`lab_manual.pdf` and `calculus_notes.pdf` are synthetic fixtures used by `python manage.py seed_demo`. Use `sample_print.pdf` to try the student PDF upload flow. The fixtures contain blank pages and no student material.

After seeding, Django serves copies through the normal authenticated download endpoints. Local uploaded documents and the local SQLite database are ignored by Git.
