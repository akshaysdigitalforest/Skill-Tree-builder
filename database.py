from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Skill, SubBranch, Topic

# Always store the SQLite database next to this project, regardless of
# the directory from which Streamlit/Python was launched.
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DB_PATH = DATA_DIR / "learning_tree.db"
DATABASE_URL = f"sqlite:///{DB_PATH.as_posix()}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


def init_db():
    # Import the declarative Base used by the actual models.
    from models import Base as ModelBase

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    ModelBase.metadata.create_all(bind=engine)


def get_session():
    return SessionLocal()


def seed_demo_data():
    db = get_session()
    try:
        if db.query(Skill).count() > 0:
            return

        python = Skill(
            name="Python",
            description="Programming foundations and advanced Python.",
            category="Programming",
            icon="🐍",
            color="#4cc9f0",
            position_x=0,
            position_y=0,
        )
        sql = Skill(
            name="SQL",
            description="Relational databases and analytical SQL.",
            category="Data",
            icon="🗄️",
            color="#f9c74f",
            position_x=0,
            position_y=1,
        )
        de = Skill(
            name="Data Engineering",
            description="ETL, pipelines, warehouses and cloud data systems.",
            category="Data",
            icon="⚙️",
            color="#90be6d",
            position_x=0,
            position_y=2,
        )
        ai = Skill(
            name="AI & Machine Learning",
            description="Machine learning, LLMs and applied AI.",
            category="AI",
            icon="🤖",
            color="#c77dff",
            position_x=0,
            position_y=3,
        )
        cloud = Skill(
            name="Cloud",
            description="Cloud infrastructure and data platforms.",
            category="Cloud",
            icon="☁️",
            color="#00b4d8",
            position_x=0,
            position_y=4,
        )
        automation = Skill(
            name="Automation",
            description="APIs, bots, workflows and agentic automation.",
            category="Automation",
            icon="⚡",
            color="#ff7b00",
            position_x=0,
            position_y=5,
        )

        db.add_all([python, sql, de, ai, cloud, automation])
        db.flush()

        def add_branch(skill, name, topics, progress=None):
            branch = SubBranch(
                skill_id=skill.id,
                name=name,
                description=f"{name} learning path",
                icon="◈",
                color=skill.color,
            )
            db.add(branch)
            db.flush()

            for i, topic_name in enumerate(topics):
                p = 0
                if progress and i < len(progress):
                    p = progress[i]

                db.add(
                    Topic(
                        sub_branch_id=branch.id,
                        name=topic_name,
                        description=f"Learn and practice {topic_name}.",
                        status=(
                            "Completed"
                            if p == 100
                            else ("In Progress" if p > 0 else "Not Started")
                        ),
                        progress=p,
                        difficulty="Beginner" if i < 2 else "Intermediate",
                        estimated_hours=3 + i,
                        priority="High" if i == 0 else "Medium",
                    )
                )

            return branch

        add_branch(
            python,
            "Fundamentals",
            ["Variables", "Data Types", "Lists & Dictionaries", "Conditions", "Loops"],
            [100, 100, 80, 70, 60],
        )
        add_branch(
            python,
            "Intermediate Python",
            ["Functions", "Exceptions", "File Handling", "Modules", "Comprehensions"],
            [80, 70, 50, 30, 20],
        )
        add_branch(
            python,
            "Advanced Python",
            ["OOP", "Decorators", "Generators", "Async Programming", "Testing"],
            [50, 20, 0, 0, 0],
        )

        add_branch(
            sql,
            "SQL Fundamentals",
            ["SELECT", "WHERE", "GROUP BY", "JOIN"],
            [100, 100, 80, 60],
        )
        add_branch(
            sql,
            "Advanced SQL",
            ["CTEs", "Window Functions", "Subqueries", "Query Optimization"],
            [50, 30, 20, 0],
        )

        add_branch(
            de,
            "ETL & Pipelines",
            ["Extract", "Transform", "Load", "Incremental ETL", "Orchestration"],
            [100, 80, 60, 40, 20],
        )
        add_branch(
            de,
            "Data Warehousing",
            ["Star Schema", "Fact Tables", "Dimensions", "Partitioning"],
            [60, 40, 20, 0],
        )

        add_branch(
            ai,
            "ML Foundations",
            ["Statistics", "Supervised Learning", "Unsupervised Learning", "Model Evaluation"],
            [50, 30, 10, 0],
        )
        add_branch(
            ai,
            "LLM Engineering",
            ["Prompt Engineering", "Embeddings", "RAG", "Agents"],
            [70, 40, 20, 0],
        )

        add_branch(
            cloud,
            "GCP",
            ["Cloud Storage", "BigQuery", "Cloud Run", "IAM"],
            [70, 50, 30, 20],
        )
        add_branch(
            cloud,
            "AWS",
            ["S3", "Lambda", "Glue", "IAM"],
            [0, 0, 0, 0],
        )

        add_branch(
            automation,
            "APIs",
            ["HTTP Basics", "REST APIs", "FastAPI", "Authentication"],
            [80, 60, 40, 20],
        )
        add_branch(
            automation,
            "Workflow Automation",
            ["Webhooks", "n8n", "Telegram Bots", "AI Workflows"],
            [80, 70, 50, 30],
        )

        db.commit()
    finally:
        db.close()
