import unittest
from pydantic import ValidationError

from app.schemas import ExperienceIn


class ExperienceSchemaTests(unittest.TestCase):
    def test_questions_are_optional(self):
        experience = ExperienceIn(
            company="Acme",
            position="Backend engineer",
            experience="Three interview rounds.",
        )

        self.assertEqual(experience.questions, "")

    def test_required_text_cannot_be_blank(self):
        with self.assertRaises(ValidationError):
            ExperienceIn(
                company="   ",
                position="Backend engineer",
                experience="Three interview rounds.",
            )

    def test_text_fields_have_reasonable_limits(self):
        with self.assertRaises(ValidationError):
            ExperienceIn(
                company="Acme",
                position="Backend engineer",
                experience="x" * 12001,
            )

    def test_rich_text_is_sanitized_and_preserved(self):
        experience = ExperienceIn(
            company="Acme",
            position="Backend engineer",
            experience='<p>Round one <strong>onsite</strong></p><img src=x onerror="alert(1)">',
            questions="<ul><li>Explain a database migration.</li></ul>",
        )

        self.assertIn("<strong>onsite</strong>", experience.experience)
        self.assertNotIn("onerror", experience.experience)
        self.assertIn("<li>Explain a database migration.</li>", experience.questions)

    def test_required_experience_rejects_empty_rich_text(self):
        with self.assertRaises(ValidationError):
            ExperienceIn(
                company="Acme",
                position="Backend engineer",
                experience="<p><br></p>",
            )

    def test_empty_rich_text_questions_normalize_to_empty(self):
        experience = ExperienceIn(
            company="Acme",
            position="Backend engineer",
            experience="<p>Three interview rounds.</p>",
            questions="<p><br></p>",
        )

        self.assertEqual(experience.questions, "")


if __name__ == "__main__":
    unittest.main()
