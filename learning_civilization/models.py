from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Text
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True)
    name = Column(String(150), nullable=False, unique=True)
    description = Column(Text, default="")
    category = Column(String(80), default="General")
    icon = Column(String(20), default="◆")
    color = Column(String(20), default="#4cc9f0")
    position_x = Column(Integer, default=0)
    position_y = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    branches = relationship(
        "SubBranch",
        back_populates="skill",
        cascade="all, delete-orphan",
    )

class SubBranch(Base):
    __tablename__ = "sub_branches"

    id = Column(Integer, primary_key=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(150), nullable=False)
    description = Column(Text, default="")
    icon = Column(String(20), default="◈")
    color = Column(String(20), default="#4cc9f0")
    prerequisite_id = Column(Integer, ForeignKey("sub_branches.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    skill = relationship("Skill", back_populates="branches")
    topics = relationship(
        "Topic",
        back_populates="sub_branch",
        cascade="all, delete-orphan",
    )

class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True)
    sub_branch_id = Column(Integer, ForeignKey("sub_branches.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text, default="")
    status = Column(String(30), default="Not Started")
    progress = Column(Float, default=0)
    difficulty = Column(String(30), default="Beginner")
    estimated_hours = Column(Float, default=1)
    actual_hours = Column(Float, default=0)
    priority = Column(String(30), default="Medium")
    resource_url = Column(String(500), default="")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    sub_branch = relationship("SubBranch", back_populates="topics")
