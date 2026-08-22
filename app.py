import streamlit as st
from database import init_db, seed_demo_data
from components.styles import inject_css
from components.sidebar_toggle import render_sidebar_toggle
from pages.dashboard import render_dashboard
from pages.skill_tree import render_skill_tree
from pages.manage_skills import render_manage_skills
from pages.analytics import render_analytics
from pages.settings import render_settings

st.set_page_config(
    page_title="Learning Civilization",
    page_icon="🌳",
    layout="wide",
    initial_sidebar_state="expanded",
)

init_db()
seed_demo_data()
inject_css()
render_sidebar_toggle()

if "page" not in st.session_state:
    st.session_state.page = "Dashboard"

with st.sidebar:
    st.markdown(
        '<div class="sidebar-brand">'
        '<div class="brand-title">🧠 LEARNING <span class="brand-accent">CIVILIZATION</span></div>'
        '<div style="color:#8fa9bf !important;font-size:.78rem;margin-top:.3rem;">Build • Learn • Unlock • Master</div>'
        '</div>',
        unsafe_allow_html=True,
    )

    st.markdown('<div class="sidebar-section">Main Menu</div>', unsafe_allow_html=True)
    pages = {
        "🏠  Dashboard": "Dashboard",
        "🌳  Skill Tree": "Skill Tree",
        "🛠️  Manage Skills": "Manage Skills",
        "📊  Analytics": "Analytics",
        "⚙️  Settings": "Settings",
    }
    for label, page_name in pages.items():
        if st.button(
            label,
            key=f"nav_{page_name}",
            use_container_width=True,
            type="primary" if st.session_state.page == page_name else "secondary",
        ):
            st.session_state.page = page_name
            st.rerun()

    st.markdown('<div class="sidebar-section">Learning</div>', unsafe_allow_html=True)
    for label, page_name in {
        "📚  My Topics": "Manage Skills",
        "🎯  In Progress": "Manage Skills",
        "✅  Completed": "Manage Skills",
        "🔒  Locked": "Skill Tree",
    }.items():
        if st.button(label, key=f"learn_{label}", use_container_width=True):
            st.session_state.page = page_name
            st.rerun()

    st.markdown('<div class="sidebar-section">System</div>', unsafe_allow_html=True)
    if st.button("💾  Backup / Export", key="nav_export", use_container_width=True):
        st.session_state.page = "Settings"
        st.rerun()
    if st.button("📥  Import Data", key="nav_import", use_container_width=True):
        st.session_state.page = "Settings"
        st.rerun()

    st.divider()
    st.caption("SQLite • Streamlit • Learning Tree")

if st.session_state.page == "Dashboard":
    render_dashboard()
elif st.session_state.page == "Skill Tree":
    render_skill_tree()
elif st.session_state.page == "Manage Skills":
    render_manage_skills()
elif st.session_state.page == "Analytics":
    render_analytics()
else:
    render_settings()
