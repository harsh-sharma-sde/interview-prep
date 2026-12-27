from .schemas import BlogOut


def blog_for_role(blog: BlogOut, role: str) -> BlogOut:
    if role == "admin":
        return blog

    visible_sections = []
    for section in blog.sections:
        if section.visibility == "private":
            continue
        visible_qas = []
        for qa in section.qas:
            if qa.question.visibility == "private":
                continue
            if qa.answer.visibility == "private":
                qa = qa.model_copy(update={
                    "answer": qa.answer.model_copy(update={"en": "", "hi": ""}),
                })
            visible_qas.append(qa)
        if visible_qas:
            visible_sections.append(section.model_copy(update={"qas": visible_qas}))
    return blog.model_copy(update={"sections": visible_sections})
