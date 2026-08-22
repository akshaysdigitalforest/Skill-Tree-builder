from datetime import datetime
from sqlalchemy.orm import selectinload
from database import get_session
from models import Skill, SubBranch, Topic


def get_skills():
    db = get_session()
    try:
        # Eager-load the full tree before closing the session.
        # This prevents DetachedInstanceError when Streamlit calculates
        # progress after the SQLAlchemy session has been closed.
        return (
            db.query(Skill)
            .options(
                selectinload(Skill.branches).selectinload(SubBranch.topics)
            )
            .order_by(Skill.id)
            .all()
        )
    finally:
        db.close()


def get_skill(skill_id):
    db = get_session()
    try:
        return (
            db.query(Skill)
            .options(
                selectinload(Skill.branches).selectinload(SubBranch.topics)
            )
            .filter(Skill.id == skill_id)
            .first()
        )
    finally:
        db.close()


def create_skill(name, description, category, icon, color):
    db = get_session()
    try:
        skill = Skill(
            name=name.strip(),
            description=description,
            category=category,
            icon=icon,
            color=color,
        )
        db.add(skill)
        db.commit()
        db.refresh(skill)
        return skill
    finally:
        db.close()


def update_skill(skill_id, name, description, category, icon, color):
    db = get_session()
    try:
        skill = db.query(Skill).filter(Skill.id == skill_id).first()
        if not skill:
            return False
        skill.name = name.strip()
        skill.description = description
        skill.category = category
        skill.icon = icon
        skill.color = color
        db.commit()
        return True
    finally:
        db.close()


def delete_skill(skill_id):
    db = get_session()
    try:
        skill = db.query(Skill).filter(Skill.id == skill_id).first()
        if skill:
            db.delete(skill)
            db.commit()
    finally:
        db.close()


def get_branches(skill_id=None):
    db = get_session()
    try:
        q = (
            db.query(SubBranch)
            .options(
                selectinload(SubBranch.topics),
                selectinload(SubBranch.skill),
            )
            .order_by(SubBranch.id)
        )
        if skill_id:
            q = q.filter(SubBranch.skill_id == skill_id)
        return q.all()
    finally:
        db.close()


def get_branch(branch_id):
    db = get_session()
    try:
        return (
            db.query(SubBranch)
            .options(
                selectinload(SubBranch.topics),
                selectinload(SubBranch.skill),
            )
            .filter(SubBranch.id == branch_id)
            .first()
        )
    finally:
        db.close()


def create_branch(skill_id, name, description, icon, color, prerequisite_id=None):
    db = get_session()
    try:
        branch = SubBranch(
            skill_id=skill_id,
            name=name.strip(),
            description=description,
            icon=icon,
            color=color,
            prerequisite_id=prerequisite_id,
        )
        db.add(branch)
        db.commit()
        db.refresh(branch)
        return branch
    finally:
        db.close()


def update_branch(branch_id, skill_id, name, description, icon, color, prerequisite_id=None):
    db = get_session()
    try:
        branch = db.query(SubBranch).filter(SubBranch.id == branch_id).first()
        if not branch:
            return False
        branch.skill_id = skill_id
        branch.name = name.strip()
        branch.description = description
        branch.icon = icon
        branch.color = color
        branch.prerequisite_id = prerequisite_id if prerequisite_id != branch_id else None
        db.commit()
        return True
    finally:
        db.close()


def delete_branch(branch_id):
    db = get_session()
    try:
        branch = db.query(SubBranch).filter(SubBranch.id == branch_id).first()
        if branch:
            db.delete(branch)
            db.commit()
    finally:
        db.close()


def get_topics(branch_id=None):
    db = get_session()
    try:
        q = db.query(Topic).order_by(Topic.id)
        if branch_id:
            q = q.filter(Topic.sub_branch_id == branch_id)
        return q.all()
    finally:
        db.close()


def get_topic(topic_id):
    db = get_session()
    try:
        return db.query(Topic).filter(Topic.id == topic_id).first()
    finally:
        db.close()


def create_topic(
    branch_id,
    name,
    description,
    difficulty,
    estimated_hours,
    priority,
    resource_url,
    notes,
):
    db = get_session()
    try:
        topic = Topic(
            sub_branch_id=branch_id,
            name=name.strip(),
            description=description,
            difficulty=difficulty,
            estimated_hours=estimated_hours,
            priority=priority,
            resource_url=resource_url,
            notes=notes,
        )
        db.add(topic)
        db.commit()
        db.refresh(topic)
        return topic
    finally:
        db.close()


def update_topic(topic_id, progress, status, actual_hours=None, notes=None):
    db = get_session()
    try:
        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if not topic:
            return

        topic.progress = max(0, min(100, float(progress)))
        topic.status = status

        if actual_hours is not None:
            topic.actual_hours = float(actual_hours)

        if notes is not None:
            topic.notes = notes

        if topic.progress >= 100 or topic.status == "Completed":
            topic.progress = 100
            topic.status = "Completed"
            topic.completed_at = topic.completed_at or datetime.utcnow()
        elif topic.progress > 0:
            topic.status = "In Progress"
            topic.completed_at = None
        else:
            topic.status = "Not Started"
            topic.completed_at = None

        db.commit()
    finally:
        db.close()


def update_topic_details(topic_id, branch_id, name, description, difficulty, estimated_hours, priority, resource_url, notes):
    db = get_session()
    try:
        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if not topic:
            return False
        topic.sub_branch_id = branch_id
        topic.name = name.strip()
        topic.description = description
        topic.difficulty = difficulty
        topic.estimated_hours = float(estimated_hours)
        topic.priority = priority
        topic.resource_url = resource_url
        topic.notes = notes
        db.commit()
        return True
    finally:
        db.close()


def delete_topic(topic_id):
    db = get_session()
    try:
        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        if topic:
            db.delete(topic)
            db.commit()
    finally:
        db.close()
