import unittest
from datetime import datetime, timezone

from app.schemas import BlogOut
from app.visibility import blog_for_role


def sample_blog():
    return BlogOut.model_validate({
        "id": 1,
        "type": "topic",
        "title": "Sample",
        "company": "",
        "role": "",
        "jd": "",
        "created_at": datetime.now(timezone.utc),
        "sections": [
            {
                "name": "Public section",
                "visibility": "public",
                "qas": [
                    {
                        "question": {"en": "Public question", "hi": "Public Hinglish"},
                        "answer": {
                            "en": "Private answer",
                            "hi": "Private Hinglish answer",
                            "visibility": "private",
                        },
                    },
                    {
                        "question": {
                            "en": "Private question",
                            "visibility": "private",
                        },
                        "answer": {"en": "Private response"},
                    },
                ],
            },
            {
                "name": "Private section",
                "visibility": "private",
                "qas": [{"question": {"en": "Hidden"}, "answer": {"en": "Hidden"}}],
            },
        ],
    })


class BlogVisibilityTests(unittest.TestCase):
    def test_public_role_cannot_read_private_sections_questions_or_answers(self):
        blog = sample_blog()

        visible = blog_for_role(blog, "user")

        self.assertEqual([section.name for section in visible.sections], ["Public section"])
        self.assertEqual(len(visible.sections[0].qas), 1)
        answer = visible.sections[0].qas[0].answer
        self.assertEqual(answer.visibility, "private")
        self.assertEqual(answer.en, "")
        self.assertEqual(answer.hi, "")
        self.assertEqual(blog.sections[0].qas[0].answer.en, "Private answer")

    def test_admin_role_can_read_private_content(self):
        blog = sample_blog()

        visible = blog_for_role(blog, "admin")

        self.assertEqual(len(visible.sections), 2)
        self.assertEqual(len(visible.sections[0].qas), 2)
        self.assertEqual(visible.sections[0].qas[0].answer.en, "Private answer")

    def test_public_view_can_have_no_visible_sections(self):
        blog = sample_blog()
        blog = blog.model_copy(update={
            "sections": [section.model_copy(update={"visibility": "private"}) for section in blog.sections],
        })

        visible = blog_for_role(blog, "user")

        self.assertEqual(visible.sections, [])
        self.assertEqual(BlogOut.model_validate(visible.model_dump()).sections, [])

    def test_existing_content_defaults_to_public(self):
        blog = sample_blog()
        payload = blog.model_dump()
        for section in payload["sections"]:
            section.pop("visibility")
            for qa in section["qas"]:
                qa["question"].pop("visibility")
                qa["answer"].pop("visibility")

        migrated = BlogOut.model_validate(payload)

        self.assertTrue(all(section.visibility == "public" for section in migrated.sections))
        self.assertTrue(all(
            qa.question.visibility == "public" and qa.answer.visibility == "public"
            for section in migrated.sections
            for qa in section.qas
        ))


if __name__ == "__main__":
    unittest.main()
