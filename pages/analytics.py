import streamlit as st
import pandas as pd
import plotly.express as px
from calculations import statistics, skill_progress
from crud import get_skills
from components.styles import hero

def render_analytics():
    hero(
        "📊 LEARNING ANALYTICS",
        "Measure where your learning civilization is growing and where the next investment should go.",
    )

    skills = get_skills()
    rows = [
        {"Skill": s.name, "Progress": round(skill_progress(s), 1), "Topics": sum(len(b.topics) for b in s.branches)}
        for s in skills
    ]
    df = pd.DataFrame(rows)

    if df.empty:
        st.info("No data yet.")
        return

    c1, c2 = st.columns(2)
    with c1:
        fig = px.bar(df, x="Skill", y="Progress", range_y=[0, 100], text="Progress", title="Skill Progress")
        fig.update_layout(template="plotly_dark", paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)")
        st.plotly_chart(fig, use_container_width=True)

    with c2:
        fig = px.pie(df, names="Skill", values="Topics", title="Topic Distribution")
        fig.update_layout(template="plotly_dark", paper_bgcolor="rgba(0,0,0,0)")
        st.plotly_chart(fig, use_container_width=True)

    st.subheader("Skill Breakdown")
    st.dataframe(df, use_container_width=True, hide_index=True)

    stats = statistics()
    st.subheader("Time Investment")
    st.write(
        f"Estimated learning time: **{stats['estimated_hours']:.0f} hours**  \n"
        f"Recorded actual time: **{stats['actual_hours']:.0f} hours**"
    )
