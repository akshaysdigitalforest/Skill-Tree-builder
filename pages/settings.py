import streamlit as st
from pathlib import Path
import json
from database import get_session
from models import Skill, SubBranch, Topic
from components.styles import hero

def render_settings():
    hero(
        "⚙️ SETTINGS",
        "Manage application behavior and move your learning civilization between machines.",
    )

    st.subheader("Unlock System")
    enabled = st.toggle(
        "Enable prerequisite / unlock mechanics",
        value=st.session_state.get("unlock_enabled", False),
    )
    st.session_state["unlock_enabled"] = enabled
    st.caption("The prototype stores prerequisites in the database; the visual unlock rules can be extended in the next iteration.")

    st.divider()
    st.subheader("Export Learning Tree")

    if st.button("Generate JSON Export"):
        db = get_session()
        try:
            data = {
                "skills": [
                    {
                        "id": s.id, "name": s.name, "description": s.description,
                        "category": s.category, "icon": s.icon, "color": s.color,
                    }
                    for s in db.query(Skill).all()
                ],
                "sub_branches": [
                    {
                        "id": b.id, "skill_id": b.skill_id, "name": b.name,
                        "description": b.description, "icon": b.icon, "color": b.color,
                    }
                    for b in db.query(SubBranch).all()
                ],
                "topics": [
                    {
                        "id": t.id, "sub_branch_id": t.sub_branch_id, "name": t.name,
                        "description": t.description, "status": t.status, "progress": t.progress,
                        "difficulty": t.difficulty, "estimated_hours": t.estimated_hours,
                        "actual_hours": t.actual_hours, "priority": t.priority,
                        "resource_url": t.resource_url, "notes": t.notes,
                    }
                    for t in db.query(Topic).all()
                ],
            }
        finally:
            db.close()

        st.download_button(
            "⬇️ Download learning_tree.json",
            data=json.dumps(data, indent=2),
            file_name="learning_tree.json",
            mime="application/json",
        )

    st.divider()
    st.subheader("Database")
    st.caption("The SQLite database is stored at data/learning_tree.db.")

    if st.button("Clear ALL learning data", type="secondary"):
        st.session_state["confirm_clear"] = True

    if st.session_state.get("confirm_clear"):
        st.warning("This permanently deletes all skills, branches and topics.")
        if st.button("YES, DELETE EVERYTHING", type="primary"):
            db = get_session()
            try:
                db.query(Topic).delete()
                db.query(SubBranch).delete()
                db.query(Skill).delete()
                db.commit()
            finally:
                db.close()
            st.session_state["confirm_clear"] = False
            st.success("All data cleared. Restart the app or add your own tree.")
            st.rerun()
