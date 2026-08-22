import streamlit as st
from calculations import statistics, skill_progress
from crud import get_skills
from components.styles import hero, metric_card

def render_dashboard():
    hero(
        "🧠 LEARNING CIVILIZATION",
        "Build your personal technology tree. Learn topics, unlock branches, and watch your civilization of skills evolve.",
    )

    stats = statistics()
    cols = st.columns(5)
    values = [
        ("Overall", f"{stats['overall_progress']:.0f}%", "learning progress"),
        ("Skills", stats["skills"], "domains"),
        ("Branches", stats["branches"], "learning paths"),
        ("Topics", stats["topics"], "knowledge nodes"),
        ("Completed", stats["completed"], "topics mastered"),
    ]

    for col, (label, value, sub) in zip(cols, values):
        with col:
            metric_card(label, value, sub)

    st.markdown("### 🌐 Civilization Status")
    c1, c2 = st.columns([1.4, 1])

    with c1:
        st.progress(stats["overall_progress"] / 100)
        st.caption(
            f"{stats['completed']} completed • "
            f"{stats['in_progress']} in progress • "
            f"{stats['not_started']} not started"
        )

        st.markdown("### Skill Branches")
        for skill in get_skills():
            p = skill_progress(skill)
            st.markdown(f"**{skill.icon} {skill.name}** — {p:.0f}%")
            st.progress(p / 100)

    with c2:
        st.markdown("### ⏱ Learning Economy")
        metric_card("Estimated", f"{stats['estimated_hours']:.0f}h", "total planned")
        st.write("")
        metric_card("Invested", f"{stats['actual_hours']:.0f}h", "actual learning time")
        st.write("")
        remaining = max(0, stats["estimated_hours"] - stats["actual_hours"])
        metric_card("Remaining", f"{remaining:.0f}h", "estimated")
