from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPBearer
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session
from .db import Base, Blog, Experience, User, engine, get_db, settings
from .schemas import BlogIn, BlogOut, BlogType, Credentials, ExperienceIn, ExperienceOut, Token, UserOut
from .visibility import blog_for_role

hasher = PasswordHash.recommended()
bearer = HTTPBearer()

@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        email = settings.admin_email.lower()
        if not db.scalar(select(User).where(User.email == email)):
            db.add(User(email=email, password=hasher.hash(settings.admin_password), role="admin"))
            db.commit()
    yield

app = FastAPI(title="Interview Prep API", lifespan=lifespan)

def current_user(cred=Depends(bearer), db: Session = Depends(get_db)) -> User:
    try:
        uid = jwt.decode(cred.credentials, settings.jwt_secret, algorithms=["HS256"])["sub"]
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    user = db.get(User, int(uid))
    if not user:
        raise HTTPException(401, "Invalid token")
    return user

def admin(user: User = Depends(current_user)):
    if user.role != "admin":
        raise HTTPException(403, "Admin only")

def token(user: User):
    exp = datetime.now(timezone.utc) + timedelta(hours=12)
    return Token(access_token=jwt.encode({"sub": str(user.id), "exp": exp}, settings.jwt_secret, "HS256"))

@app.post("/auth/register", response_model=Token)
def register(body: Credentials, db: Session = Depends(get_db)):
    email = body.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(409, "Email already registered")
    user = User(email=email, password=hasher.hash(body.password))
    db.add(user); db.commit()
    return token(user)

@app.post("/auth/login", response_model=Token)
def login(body: Credentials, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if not user or not hasher.verify(body.password, user.password):
        raise HTTPException(401, "Wrong email or password")
    return token(user)

@app.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user

def find(id: int, db: Session = Depends(get_db)) -> Blog:
    blog = db.get(Blog, id)
    if not blog:
        raise HTTPException(404, "Blog not found")
    return blog

def find_experience(id: int, db: Session = Depends(get_db)) -> Experience:
    experience = db.get(Experience, id)
    if not experience:
        raise HTTPException(404, "Experience not found")
    return experience

def require_experience_owner(experience: Experience, user: User):
    if experience.owner_id != user.id:
        raise HTTPException(403, "You can only manage your own experiences")

@app.get("/blogs", response_model=list[BlogOut])
def list_blogs(
    type: BlogType | None = None,
    offset: int = 0,
    db: Session = Depends(get_db),
    user: User = Depends(current_user),
):
    q = select(Blog).order_by(Blog.id.desc()).offset(offset).limit(20)
    blogs = db.scalars(q.where(Blog.type == type) if type else q).all()
    return [blog_for_role(BlogOut.model_validate(blog), user.role) for blog in blogs]

@app.get("/blogs/{id}", response_model=BlogOut)
def get_blog(blog: Blog = Depends(find), user: User = Depends(current_user)):
    return blog_for_role(BlogOut.model_validate(blog), user.role)

@app.post("/blogs", response_model=BlogOut, status_code=201, dependencies=[Depends(admin)])
def create_blog(body: BlogIn, db: Session = Depends(get_db)):
    blog = Blog(**body.model_dump())
    db.add(blog); db.commit()
    return blog

@app.put("/blogs/{id}", response_model=BlogOut, dependencies=[Depends(admin)])
def update_blog(body: BlogIn, blog: Blog = Depends(find), db: Session = Depends(get_db)):
    for k, v in body.model_dump().items():
        setattr(blog, k, v)
    db.commit()
    return blog

@app.delete("/blogs/{id}", status_code=204, dependencies=[Depends(admin)])
def delete_blog(blog: Blog = Depends(find), db: Session = Depends(get_db)):
    db.delete(blog); db.commit()

@app.get("/experiences", response_model=list[ExperienceOut])
def list_experiences(db: Session = Depends(get_db), _: User = Depends(current_user)):
    return db.scalars(select(Experience).order_by(Experience.id.desc())).all()

@app.get("/experiences/{id}", response_model=ExperienceOut)
def get_experience(_: User = Depends(current_user), experience: Experience = Depends(find_experience)):
    return experience

@app.post("/experiences", response_model=ExperienceOut, status_code=201)
def create_experience(body: ExperienceIn, db: Session = Depends(get_db), user: User = Depends(current_user)):
    experience = Experience(owner_id=user.id, **body.model_dump())
    db.add(experience)
    db.commit()
    db.refresh(experience)
    return experience

@app.put("/experiences/{id}", response_model=ExperienceOut)
def update_experience(
    body: ExperienceIn,
    user: User = Depends(current_user),
    experience: Experience = Depends(find_experience),
    db: Session = Depends(get_db),
):
    require_experience_owner(experience, user)
    for key, value in body.model_dump().items():
        setattr(experience, key, value)
    db.commit()
    db.refresh(experience)
    return experience

@app.delete("/experiences/{id}", status_code=204)
def delete_experience(
    user: User = Depends(current_user),
    experience: Experience = Depends(find_experience),
    db: Session = Depends(get_db),
):
    require_experience_owner(experience, user)
    db.delete(experience)
    db.commit()
