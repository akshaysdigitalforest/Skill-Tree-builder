import streamlit as st


def inject_css():
    st.markdown(
        """
        <style>
        :root { color-scheme: dark; }
        html, body, [class*="css"] { font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }

        .stApp {
            background:
                radial-gradient(circle at 12% 8%, rgba(0, 190, 255, .11), transparent 26%),
                radial-gradient(circle at 88% 55%, rgba(139, 92, 246, .10), transparent 28%),
                #07111f;
            color: #eef7ff;
        }

        [data-testid="stHeader"] {
            background: rgba(4, 12, 24, .96) !important;
            border-bottom: 1px solid #17304c;
        }
        [data-testid="stToolbar"] { color: #dbeafe !important; }

        /* Keep Streamlit's native sidebar control reachable. Some Streamlit
           releases hide this control after the sidebar is collapsed. The
           custom iframe toggle in sidebar_toggle.py provides a second route,
           but these rules also keep the native control visible/clickable. */
        [data-testid="stSidebarCollapseButton"],
        [data-testid="stSidebarCollapseButton"] button,
        [data-testid="collapsedControl"],
        [data-testid="collapsedControl"] button {
            visibility: visible !important;
            opacity: 1 !important;
            pointer-events: auto !important;
        }
        [data-testid="stSidebarCollapseButton"] button {
            color: #dff7ff !important;
        }

        [data-testid="stSidebar"] {
            background: linear-gradient(180deg, #071525 0%, #091a2d 100%) !important;
            border-right: 1px solid #21405e;
            min-width: 270px;
        }
        [data-testid="stSidebar"] > div:first-child { padding-top: 1rem; }
        [data-testid="stSidebar"] * { color: #d9e8f7 !important; }
        [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] p { color: #9db4c9 !important; }
        [data-testid="stSidebar"] hr { border-color: #1d3853 !important; }

        /* Sidebar navigation buttons: explicit dark background + high-contrast text. */
        [data-testid="stSidebar"] div.stButton > button {
            width: 100%;
            min-height: 44px;
            justify-content: flex-start;
            text-align: left;
            padding: .65rem .85rem;
            margin: .18rem 0;
            border-radius: 10px;
            border: 1px solid #274563 !important;
            background: #0d2035 !important;
            color: #eaf4ff !important;
            box-shadow: none !important;
            font-weight: 650;
        }
        [data-testid="stSidebar"] div.stButton > button:hover {
            background: #153454 !important;
            border-color: #42c8ff !important;
            color: #ffffff !important;
        }
        [data-testid="stSidebar"] div.stButton > button[kind="primary"] {
            background: linear-gradient(135deg, #2563eb, #7c3aed) !important;
            border-color: #53d6ff !important;
            color: #ffffff !important;
            box-shadow: 0 0 18px rgba(59, 130, 246, .25) !important;
        }
        [data-testid="stSidebar"] .sidebar-brand {
            padding: .3rem .45rem 1rem;
            border-bottom: 1px solid #1d3853;
            margin-bottom: 1rem;
        }
        .sidebar-brand .brand-title {
            font-size: 1.55rem;
            font-weight: 900;
            letter-spacing: .03em;
            color: #f3f8ff !important;
        }
        .sidebar-brand .brand-accent { color: #55d9ff !important; }
        .sidebar-section {
            color: #7f9ab3 !important;
            font-size: .72rem;
            font-weight: 800;
            letter-spacing: .12em;
            text-transform: uppercase;
            margin: 1rem .25rem .4rem;
        }

        /* Main content */
        .hero {
            border: 1px solid #24527c;
            background: linear-gradient(135deg, rgba(9, 35, 59, .96), rgba(12, 18, 36, .94));
            border-radius: 18px;
            padding: 24px 26px;
            box-shadow: 0 0 30px rgba(0, 180, 216, .08);
            margin-bottom: 18px;
        }
        .hero h1 { margin: 0; color: #8be9fd; font-size: 2.15rem; letter-spacing: .03em; }
        .hero p { color: #a9c0d5; margin: .45rem 0 0; }

        .metric-card {
            background: linear-gradient(145deg, #0d2035, #091626);
            border: 1px solid #21415f;
            border-radius: 14px;
            padding: 16px;
            min-height: 105px;
        }
        .metric-label { color: #91acc4; font-size: .82rem; }
        .metric-value { font-size: 1.8rem; font-weight: 800; color: #f2f8ff; }
        .metric-sub { color: #6dd3ff; font-size: .78rem; }

        .section-card {
            background: linear-gradient(145deg, rgba(12, 29, 49, .96), rgba(8, 20, 35, .96));
            border: 1px solid #1d4262;
            border-radius: 14px;
            padding: 16px;
            margin-bottom: 12px;
        }
        .tree-note {
            color: #b7cadc;
            background: rgba(8, 25, 43, .85);
            border: 1px solid #1b3854;
            border-radius: 10px;
            padding: 10px 14px;
        }
        .topic-card {
            border: 1px solid #1e3c59;
            border-radius: 12px;
            padding: 12px;
            background: #0a1727;
            margin-bottom: 8px;
        }

        /* Make every form widget readable in dark mode. */
        .stTextInput input, .stTextArea textarea, .stNumberInput input,
        .stSelectbox [data-baseweb="select"] > div,
        .stMultiSelect [data-baseweb="select"] > div {
            background: #f4f7fb !important;
            color: #102033 !important;
            border-color: #526b83 !important;
        }
        .stTextInput label, .stTextArea label, .stNumberInput label,
        .stSelectbox label, .stMultiSelect label, .stColorPicker label,
        .stSlider label, .stCheckbox label, .stToggle label {
            color: #c7d8e8 !important;
            font-weight: 600;
        }
        [data-baseweb="popover"] { background: #0c1c30 !important; }
        [data-baseweb="menu"] { background: #10253b !important; }
        [data-baseweb="menu"] * { color: #eaf4ff !important; }
        .stButton > button { border-radius: 9px; font-weight: 700; }

        /* Manage Tree cards */
        .editor-card {
            border: 1px solid #244765;
            border-radius: 14px;
            background: linear-gradient(145deg, #0b1d31, #081525);
            padding: 14px 16px;
            margin: 8px 0;
        }
        .editor-title { color: #f3f8ff; font-size: 1.02rem; font-weight: 800; }
        .editor-meta { color: #8fa9bf; font-size: .82rem; margin-top: 3px; }
        .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 999px;
            background: #102c45;
            border: 1px solid #285273;
            color: #73d8ff !important;
            font-size: .72rem;
            font-weight: 700;
        }

        /* Expander text must remain visible. */
        [data-testid="stExpander"] { border: 1px solid #1e3d5b !important; background: rgba(9, 22, 38, .7) !important; }
        [data-testid="stExpander"] summary { color: #eef7ff !important; }
        [data-testid="stExpander"] summary p { color: #eef7ff !important; }

        @media (max-width: 900px) {
            [data-testid="stSidebar"] { min-width: 220px; }
            .hero h1 { font-size: 1.6rem; }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def hero(title, subtitle):
    st.markdown(
        f'<div class="hero"><h1>{title}</h1><p>{subtitle}</p></div>',
        unsafe_allow_html=True,
    )


def metric_card(label, value, sub=""):
    st.markdown(
        f'<div class="metric-card"><div class="metric-label">{label}</div>'
        f'<div class="metric-value">{value}</div><div class="metric-sub">{sub}</div></div>',
        unsafe_allow_html=True,
    )
