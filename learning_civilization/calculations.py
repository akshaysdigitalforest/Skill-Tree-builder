from sqlalchemy import func
from database import get_session
from models import Skill, SubBranch, Topic


def topic_progress(topic):
    return float(topic.progress or 0)


def branch_progress(branch):
    if not branch.topics:
        return 0.0
    return sum(topic_progress(t) for t in branch.topics) / len(branch.topics)


def skill_progress(skill):
    if not skill.branches:
        return 0.0
    return sum(branch_progress(b) for b in skill.branches) / len(skill.branches)


def overall_progress():
    db = get_session()
    try:
        # Query the full tree in the same session used for calculation.
        from sqlalchemy.orm import selectinload
        skills = (
            db.query(Skill)
            .options(
                selectinload(Skill.branches).selectinload(SubBranch.topics)
            )
            .all()
        )

        if not skills:
            return 0.0

        return sum(skill_progress(s) for s in skills) / len(skills)
    finally:
        db.close()


def statistics():
    db = get_session()
    try:
        skills = db.query(Skill).count()
        branches = db.query(SubBranch).count()
        topics = db.query(Topic).count()
        completed = db.query(Topic).filter(Topic.progress >= 100).count()
        in_progress = db.query(Topic).filter(
            Topic.progress > 0,
            Topic.progress < 100,
        ).count()
        not_started = db.query(Topic).filter(Topic.progress <= 0).count()

        estimated = (
            db.query(func.coalesce(func.sum(Topic.estimated_hours), 0))
            .scalar()
            or 0
        )
        actual = (
            db.query(func.coalesce(func.sum(Topic.actual_hours), 0))
            .scalar()
            or 0
        )

        # Calculate overall progress using the same active session.
        from sqlalchemy.orm import selectinload

        loaded_skills = (
            db.query(Skill)
            .options(
                selectinload(Skill.branches).selectinload(SubBranch.topics)
            )
            .all()
        )

        overall = (
            sum(skill_progress(s) for s in loaded_skills) / len(loaded_skills)
            if loaded_skills
            else 0.0
        )

        return {
            "skills": skills,
            "branches": branches,
            "topics": topics,
            "completed": completed,
            "in_progress": in_progress,
            "not_started": not_started,
            "estimated_hours": float(estimated),
            "actual_hours": float(actual),
            "overall_progress": overall,
        }
    finally:
        db.close()
