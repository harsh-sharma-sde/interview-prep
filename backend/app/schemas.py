from datetime import datetime
from html import unescape
from typing import Annotated, Literal
import nh3
from pydantic import AfterValidator, BaseModel, ConfigDict, Field, model_validator

BlogType = Literal["prep", "company", "topic"]
Visibility = Literal["public", "private"]
ATTRS = {"a": {"href"}, "code": {"class"}}
Html = Annotated[str, AfterValidator(lambda v: nh3.clean(v, attributes=ATTRS))]

class Model(BaseModel):
    model_config = ConfigDict(from_attributes=True, json_schema_serialization_defaults_required=True)

class Content(Model):
    en: Html
    hi: Html = ""          # Hinglish, optional
    visibility: Visibility = "public"

class QA(Model):
    question: Content
    answer: Content

class Section(Model):
    name: str = ""         # topic name for topic-wise blogs
    visibility: Visibility = "public"
    qas: list[QA]

class BlogIn(Model):
    type: BlogType
    title: str = Field(min_length=3, max_length=200)
    company: str = ""
    role: str = ""
    jd: Html = ""
    sections: list[Section] = Field(min_length=1)

    @model_validator(mode="after")
    def check_type(self):
        if not self.sections or any(not section.qas for section in self.sections):
            raise ValueError("Every section needs at least one question")
        if self.type == "company" and not (self.company and self.role):
            raise ValueError("Company and role are required")
        if self.type == "topic" and not all(s.name for s in self.sections):
            raise ValueError("Every topic needs a name")
        return self

class BlogOut(Model):
    id: int
    type: BlogType
    title: str
    company: str
    role: str
    jd: Html
    sections: list[Section]
    created_at: datetime

class ExperienceIn(Model):
    company: str = Field(min_length=1, max_length=160)
    position: str = Field(min_length=1, max_length=160)
    experience: Html = Field(min_length=1, max_length=12000)
    questions: Html = Field(default="", max_length=12000)

    @model_validator(mode="after")
    def check_required_text(self):
        for field in ("company", "position", "experience"):
            plain_text = nh3.clean(getattr(self, field), tags=set())
            if not unescape(plain_text).strip():
                raise ValueError(f"{field.capitalize()} cannot be blank")
        questions_text = unescape(nh3.clean(self.questions, tags=set()))
        if not questions_text.strip():
            self.questions = ""
        return self

class ExperienceOut(ExperienceIn):
    id: int
    owner_id: int
    created_at: datetime

class Credentials(Model):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: str = Field(min_length=8, max_length=128)

class UserOut(Model):
    id: int
    email: str
    role: Literal["admin", "user"]

class Token(Model):
    access_token: str
