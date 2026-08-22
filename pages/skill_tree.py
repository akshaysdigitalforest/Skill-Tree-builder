import streamlit as st
from crud import get_skills, get_branches, get_topics, update_topic
from calculations import skill_progress, branch_progress
from components.styles import hero

try:
    from streamlit_agraph import agraph, Node, Edge, Config
    GRAPH_AVAILABLE = True
except Exception:
    GRAPH_AVAILABLE = False

def render_skill_tree():
    hero(
        "🌳 SKILL TREE",
        "Explore your learning civilization. Click a node to inspect its progress and topics.",
    )

    skills = get_skills()
    if not skills:
        st.info("Create your first skill from Manage Skills.")
        return

    if not GRAPH_AVAILABLE:
        st.warning(
            "The interactive graph package is unavailable. Install dependencies with "
            "`pip install -r requirements.txt` and restart Streamlit."
        )
        _fallback_tree(skills)
        return

    nodes = []
    edges = []

    for skill in skills:
        p = skill_progress(skill)
        nodes.append(
            Node(
                id=f"s-{skill.id}",
                label=f"{skill.icon} {skill.name}\n{p:.0f}%",
                size=32,
                color=skill.color,
                shape="dot",
            )
        )

        for branch in skill.branches:
            bp = branch_progress(branch)
            nodes.append(
                Node(
                    id=f"b-{branch.id}",
                    label=f"{branch.icon} {branch.name}\n{bp:.0f}%",
                    size=23,
                    color=branch.color,
                    shape="dot",
                )
            )
            edges.append(
                Edge(
                    source=f"s-{skill.id}",
                    target=f"b-{branch.id}",
                    color=skill.color,
                    type="CURVE_SMOOTH",
                )
            )

            for topic in branch.topics:
                topic_color = "#43aa8b" if topic.progress >= 100 else ("#f9c74f" if topic.progress > 0 else "#46566b")
                nodes.append(
                    Node(
                        id=f"t-{topic.id}",
                        label=f"{topic.name}\n{topic.progress:.0f}%",
                        size=15,
                        color=topic_color,
                        shape="dot",
                    )
                )
                edges.append(
                    Edge(
                        source=f"b-{branch.id}",
                        target=f"t-{topic.id}",
                        color="#27445f",
                        type="CURVE_SMOOTH",
                    )
                )

    config = Config(
        width="100%",
        height=680,
        directed=True,
        physics=True,
        hierarchical=False,
        nodeHighlightBehavior=True,
        highlightColor="#8be9fd",
        collapsible=False,
        fit=True,
        stabilization=True,
    )

    clicked = agraph(nodes=nodes, edges=edges, config=config)

    if clicked:
        st.session_state["selected_node"] = clicked

    selected = st.session_state.get("selected_node")
    if selected:
        _render_selected(selected)

    st.markdown(
        '<div class="tree-note">🟦 Available/In progress &nbsp;&nbsp; '
        '🟩 Completed &nbsp;&nbsp; ⚪ Not started &nbsp;&nbsp; '
        'Drag, zoom and click nodes to explore.</div>',
        unsafe_allow_html=True,
    )

def _render_selected(selected):
    from crud import get_skill, get_branch, get_topic
    if selected.startswith("s-"):
        skill = get_skill(int(selected[2:]))
        if not skill:
            return
        st.markdown(f"## {skill.icon} {skill.name}")
        st.caption(skill.description)
        st.write(f"**Progress:** {skill_progress(skill):.0f}%")
        st.progress(skill_progress(skill) / 100)
        return

    if selected.startswith("b-"):
        branch = get_branch(int(selected[2:]))
        if not branch:
            return
        st.markdown(f"## {branch.icon} {branch.name}")
        st.caption(branch.description)
        st.write(f"**Progress:** {branch_progress(branch):.0f}%")
        st.progress(branch_progress(branch) / 100)
        for topic in branch.topics:
            st.markdown(
                f"**{'✓' if topic.progress >= 100 else '◐' if topic.progress > 0 else '○'} "
                f"{topic.name}** — {topic.progress:.0f}%"
            )
        return

    if selected.startswith("t-"):
        topic = get_topic(int(selected[2:]))
        if not topic:
            return
        st.markdown(f"## 📘 {topic.name}")
        st.caption(topic.description)
        new_progress = st.slider(
            "Progress",
            0,
            100,
            int(topic.progress),
            key=f"progress_{topic.id}",
        )
        status = "Completed" if new_progress == 100 else ("In Progress" if new_progress > 0 else "Not Started")
        if st.button("Save Progress", key=f"save_{topic.id}", type="primary"):
            update_topic(topic.id, new_progress, status)
            st.success("Progress saved.")
            st.rerun()

def _fallback_tree(skills):
    for skill in skills:
        with st.expander(f"{skill.icon} {skill.name} — {skill_progress(skill):.0f}%"):
            for branch in skill.branches:
                with st.expander(f"{branch.icon} {branch.name} — {branch_progress(branch):.0f}%"):
                    for topic in branch.topics:
                        st.write(f"{topic.name} — {topic.progress:.0f}%")
