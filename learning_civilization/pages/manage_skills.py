import streamlit as st
from crud import (
    get_skills, create_skill, update_skill, delete_skill,
    get_branches, create_branch, update_branch, delete_branch,
    get_topics, create_topic, update_topic_details, delete_topic,
    update_topic,
)
from components.styles import hero

CATEGORIES = ["Programming", "Data", "AI", "Cloud", "Automation", "Robotics", "Other"]
DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"]
PRIORITIES = ["Low", "Medium", "High"]


def render_manage_skills():
    hero(
        "🛠️ MANAGE YOUR TECHNOLOGY TREE",
        "Create, edit and organize domains → sub-branches → topics without touching Python code.",
    )

    st.info("💡 Start with a Skill Domain. Then open **Sub-Branches** to create the learning paths underneath it. Finally add Topics inside each branch.")
    tabs = st.tabs(["🌐 Skill Domains", "🔗 Sub-Branches", "📘 Topics"])
    with tabs[0]:
        _skills_tab()
    with tabs[1]:
        _branches_tab()
    with tabs[2]:
        _topics_tab()


def _skills_tab():
    st.subheader("1. Create a Skill Domain")
    with st.form("create_skill", clear_on_submit=True):
        c1, c2 = st.columns(2)
        with c1:
            name = st.text_input("Skill name", placeholder="e.g. Cybersecurity")
            category = st.selectbox("Category", CATEGORIES)
            icon = st.text_input("Icon / emoji", value="◆", max_chars=4)
        with c2:
            color = st.color_picker("Node color", "#4cc9f0")
            description = st.text_area("Description", placeholder="What will this domain teach?")
        if st.form_submit_button("➕ CREATE SKILL DOMAIN", type="primary"):
            if not name.strip():
                st.error("Skill name is required.")
            else:
                try:
                    create_skill(name, description, category, icon, color)
                    st.success(f"Created skill domain: {name}")
                    st.rerun()
                except Exception as exc:
                    st.error(f"Could not create skill: {exc}")

    st.subheader("Existing Skill Domains")
    skills = get_skills()
    if not skills:
        st.info("No skill domains yet.")
        return

    for skill in skills:
        branches = get_branches(skill.id)
        topic_count = sum(len(b.topics) for b in branches)
        with st.container(border=True):
            c1, c2, c3 = st.columns([5, 2, 1])
            with c1:
                st.markdown(f"### {skill.icon} {skill.name}")
                st.caption(f"{skill.category}  •  {len(branches)} branches  •  {topic_count} topics")
                st.write(skill.description or "No description")
            with c2:
                st.color_picker("Color", skill.color, key=f"skill_color_view_{skill.id}", disabled=True)
            with c3:
                if st.button("✏️ Edit", key=f"edit_skill_{skill.id}"):
                    st.session_state["edit_skill_id"] = skill.id
                if st.button("🗑️ Delete", key=f"del_skill_{skill.id}"):
                    st.session_state["delete_skill_id"] = skill.id

        if st.session_state.get("edit_skill_id") == skill.id:
            _edit_skill(skill)
        if st.session_state.get("delete_skill_id") == skill.id:
            st.warning(f"Delete **{skill.name}** and all of its branches/topics?")
            a, b = st.columns(2)
            with a:
                if st.button("Yes, delete domain", key=f"confirm_skill_{skill.id}", type="primary"):
                    delete_skill(skill.id)
                    st.session_state.pop("delete_skill_id", None)
                    st.session_state.pop("edit_skill_id", None)
                    st.rerun()
            with b:
                if st.button("Cancel", key=f"cancel_skill_{skill.id}"):
                    st.session_state.pop("delete_skill_id", None)
                    st.rerun()


def _edit_skill(skill):
    st.markdown("#### ✏️ Edit Skill Domain")
    with st.form(f"edit_skill_form_{skill.id}"):
        c1, c2 = st.columns(2)
        with c1:
            name = st.text_input("Name", skill.name)
            category = st.selectbox("Category", CATEGORIES, index=CATEGORIES.index(skill.category) if skill.category in CATEGORIES else 0)
            icon = st.text_input("Icon", skill.icon, max_chars=4)
        with c2:
            color = st.color_picker("Color", skill.color)
            description = st.text_area("Description", skill.description or "")
        a, b = st.columns(2)
        with a:
            save = st.form_submit_button("💾 SAVE CHANGES", type="primary")
        with b:
            cancel = st.form_submit_button("Cancel")
        if save:
            if not name.strip():
                st.error("Name is required.")
            else:
                update_skill(skill.id, name, description, category, icon, color)
                st.session_state.pop("edit_skill_id", None)
                st.success("Skill updated.")
                st.rerun()
        if cancel:
            st.session_state.pop("edit_skill_id", None)
            st.rerun()


def _branches_tab():
    skills = get_skills()
    if not skills:
        st.info("Create a skill domain first.")
        return

    st.subheader("2. Create a Sub-Branch / Learning Path")
    with st.form("create_branch", clear_on_submit=True):
        skill = st.selectbox("Parent Skill Domain", skills, format_func=lambda x: f"{x.icon}  {x.name}")
        c1, c2 = st.columns(2)
        with c1:
            name = st.text_input("Sub-branch name", placeholder="e.g. Advanced Python")
            icon = st.text_input("Icon", value="◈", max_chars=4)
        with c2:
            color = st.color_picker("Branch color", skill.color)
            description = st.text_area("Description", placeholder="What belongs in this learning path?")

        # Optional prerequisite creates the Civilization-style unlock relationship.
        existing = [b for s in skills for b in get_branches(s.id)]
        prerequisite = st.selectbox(
            "Prerequisite branch (optional)",
            [None] + existing,
            format_func=lambda x: "None — available immediately" if x is None else f"{x.name}  ({x.skill.name})",
        )
        if st.form_submit_button("➕ CREATE SUB-BRANCH", type="primary"):
            if not name.strip():
                st.error("Sub-branch name is required.")
            else:
                create_branch(skill.id, name, description, icon, color, prerequisite.id if prerequisite else None)
                st.success(f"Created {name} under {skill.name}")
                st.rerun()

    st.subheader("Existing Sub-Branches")
    for skill in skills:
        branches = get_branches(skill.id)
        if not branches:
            continue
        st.markdown(f"### {skill.icon} {skill.name}")
        for branch in branches:
            with st.container(border=True):
                c1, c2, c3 = st.columns([6, 2, 1])
                with c1:
                    st.markdown(f"**{branch.icon} {branch.name}**")
                    st.caption(f"{len(branch.topics)} topics  •  {branch.description or 'No description'}")
                    if branch.prerequisite_id:
                        prereq = next((b for b in get_branches() if b.id == branch.prerequisite_id), None)
                        if prereq:
                            st.markdown(f'<span class="badge">🔒 Unlock after: {prereq.name}</span>', unsafe_allow_html=True)
                with c2:
                    st.color_picker("Color", branch.color, key=f"branch_color_{branch.id}", disabled=True)
                with c3:
                    if st.button("✏️ Edit", key=f"edit_branch_{branch.id}"):
                        st.session_state["edit_branch_id"] = branch.id
                    if st.button("🗑️ Delete", key=f"del_branch_{branch.id}"):
                        st.session_state["delete_branch_id"] = branch.id

            if st.session_state.get("edit_branch_id") == branch.id:
                _edit_branch(branch, skills)
            if st.session_state.get("delete_branch_id") == branch.id:
                st.warning(f"Delete **{branch.name}** and its topics?")
                a, b = st.columns(2)
                with a:
                    if st.button("Yes, delete branch", key=f"confirm_branch_{branch.id}", type="primary"):
                        delete_branch(branch.id)
                        st.session_state.pop("delete_branch_id", None)
                        st.session_state.pop("edit_branch_id", None)
                        st.rerun()
                with b:
                    if st.button("Cancel", key=f"cancel_branch_{branch.id}"):
                        st.session_state.pop("delete_branch_id", None)
                        st.rerun()


def _edit_branch(branch, skills):
    st.markdown("#### ✏️ Edit Sub-Branch")
    all_branches = get_branches()
    valid_prereqs = [b for b in all_branches if b.id != branch.id]
    with st.form(f"edit_branch_form_{branch.id}"):
        parent = st.selectbox("Parent Skill", skills, index=next((i for i,s in enumerate(skills) if s.id == branch.skill_id), 0), format_func=lambda x: f"{x.icon} {x.name}")
        c1, c2 = st.columns(2)
        with c1:
            name = st.text_input("Name", branch.name)
            icon = st.text_input("Icon", branch.icon, max_chars=4)
        with c2:
            color = st.color_picker("Color", branch.color)
            description = st.text_area("Description", branch.description or "")
        prereq = st.selectbox(
            "Prerequisite branch",
            [None] + valid_prereqs,
            index=next((i + 1 for i,b in enumerate(valid_prereqs) if b.id == branch.prerequisite_id), 0),
            format_func=lambda x: "None — available immediately" if x is None else f"{x.name} ({x.skill.name})",
        )
        a, b = st.columns(2)
        with a:
            save = st.form_submit_button("💾 SAVE BRANCH", type="primary")
        with b:
            cancel = st.form_submit_button("Cancel")
        if save:
            if not name.strip():
                st.error("Name is required.")
            else:
                update_branch(branch.id, parent.id, name, description, icon, color, prereq.id if prereq else None)
                st.session_state.pop("edit_branch_id", None)
                st.success("Sub-branch updated.")
                st.rerun()
        if cancel:
            st.session_state.pop("edit_branch_id", None)
            st.rerun()


def _topics_tab():
    branches = get_branches()
    if not branches:
        st.info("Create a sub-branch first.")
        return

    st.subheader("3. Create a Topic / Knowledge Node")
    with st.form("create_topic", clear_on_submit=True):
        branch = st.selectbox("Parent Sub-Branch", branches, format_func=lambda x: f"{x.skill.name}  →  {x.name}")
        name = st.text_input("Topic name", placeholder="e.g. Window Functions")
        description = st.text_area("Description", placeholder="What should be learned?")
        c1, c2, c3 = st.columns(3)
        with c1:
            difficulty = st.selectbox("Difficulty", DIFFICULTIES)
        with c2:
            estimated = st.number_input("Estimated hours", min_value=0.0, value=2.0, step=0.5)
        with c3:
            priority = st.selectbox("Priority", PRIORITIES, index=1)
        resource = st.text_input("Resource URL", placeholder="https://...")
        notes = st.text_area("Notes")
        if st.form_submit_button("➕ CREATE TOPIC", type="primary"):
            if not name.strip():
                st.error("Topic name is required.")
            else:
                create_topic(branch.id, name, description, difficulty, estimated, priority, resource, notes)
                st.success(f"Created topic: {name}")
                st.rerun()

    st.subheader("Edit Topics & Progress")
    for branch in branches:
        topics = get_topics(branch.id)
        with st.expander(f"{branch.skill.icon} {branch.skill.name}  →  {branch.name}   •   {len(topics)} topics", expanded=False):
            if not topics:
                st.caption("No topics in this branch yet.")
            for topic in topics:
                with st.container(border=True):
                    c1, c2, c3, c4 = st.columns([4, 2, 1, 1])
                    with c1:
                        st.markdown(f"**{topic.name}**")
                        st.caption(f"{topic.difficulty} • {topic.priority} • {topic.estimated_hours:g}h")
                    with c2:
                        st.progress(float(topic.progress or 0) / 100)
                        st.caption(f"{topic.progress:.0f}% • {topic.status}")
                    with c3:
                        if st.button("✏️ Edit", key=f"edit_topic_{topic.id}"):
                            st.session_state["edit_topic_id"] = topic.id
                    with c4:
                        if st.button("🗑️", key=f"del_topic_{topic.id}"):
                            st.session_state["delete_topic_id"] = topic.id

                if st.session_state.get("edit_topic_id") == topic.id:
                    _edit_topic(topic, branches)
                if st.session_state.get("delete_topic_id") == topic.id:
                    st.warning(f"Delete topic **{topic.name}**?")
                    a, b = st.columns(2)
                    with a:
                        if st.button("Yes, delete", key=f"confirm_topic_{topic.id}", type="primary"):
                            delete_topic(topic.id)
                            st.session_state.pop("delete_topic_id", None)
                            st.rerun()
                    with b:
                        if st.button("Cancel", key=f"cancel_topic_{topic.id}"):
                            st.session_state.pop("delete_topic_id", None)
                            st.rerun()


def _edit_topic(topic, branches):
    st.markdown("#### ✏️ Edit Topic")
    with st.form(f"edit_topic_form_{topic.id}"):
        branch = st.selectbox("Parent Sub-Branch", branches, index=next((i for i,b in enumerate(branches) if b.id == topic.sub_branch_id), 0), format_func=lambda x: f"{x.skill.name} → {x.name}")
        name = st.text_input("Topic name", topic.name)
        description = st.text_area("Description", topic.description or "")
        c1, c2, c3 = st.columns(3)
        with c1:
            difficulty = st.selectbox("Difficulty", DIFFICULTIES, index=DIFFICULTIES.index(topic.difficulty) if topic.difficulty in DIFFICULTIES else 0)
        with c2:
            estimated = st.number_input("Estimated hours", min_value=0.0, value=float(topic.estimated_hours or 0), step=0.5)
        with c3:
            priority = st.selectbox("Priority", PRIORITIES, index=PRIORITIES.index(topic.priority) if topic.priority in PRIORITIES else 1)
        progress = st.slider("Progress", 0, 100, int(topic.progress or 0))
        actual = st.number_input("Actual learning hours", min_value=0.0, value=float(topic.actual_hours or 0), step=0.5)
        resource = st.text_input("Resource URL", topic.resource_url or "")
        notes = st.text_area("Notes", topic.notes or "")
        a, b = st.columns(2)
        with a:
            save = st.form_submit_button("💾 SAVE TOPIC", type="primary")
        with b:
            cancel = st.form_submit_button("Cancel")
        if save:
            update_topic_details(topic.id, branch.id, name, description, difficulty, estimated, priority, resource, notes)
            status = "Completed" if progress == 100 else ("In Progress" if progress > 0 else "Not Started")
            update_topic(topic.id, progress, status, actual_hours=actual, notes=notes)
            st.session_state.pop("edit_topic_id", None)
            st.success("Topic updated.")
            st.rerun()
        if cancel:
            st.session_state.pop("edit_topic_id", None)
            st.rerun()
