# 🧠 Learning Civilization

A Streamlit + SQLite learning technology tree inspired by strategy-game skill trees.

## Features

- Create unlimited skill domains
- Create unlimited sub-branches
- Create unlimited topics
- Topic progress from 0–100%
- Automatic branch and overall progress
- Interactive graph/tree view
- Dashboard
- Analytics
- Search-ready modular architecture
- SQLite persistence
- JSON export
- Dark futuristic UI
- Demo learning roadmap included

## 1. Requirements

Python 3.11 or newer is recommended.

## 2. Create virtual environment

### Windows PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use:

```powershell
.\.venv\Scripts\activate.bat
```

### Windows CMD

```cmd
python -m venv .venv
.venv\Scripts\activate
```

## 3. Install dependencies

```bash
pip install -r requirements.txt
```

## 4. Run

```bash
streamlit run app.py
```

The browser should open automatically.

## 5. Project structure

```text
learning_civilization/
├── app.py
├── database.py
├── models.py
├── crud.py
├── calculations.py
├── requirements.txt
├── README.md
├── pages/
│   ├── dashboard.py
│   ├── skill_tree.py
│   ├── manage_skills.py
│   ├── analytics.py
│   └── settings.py
├── components/
│   └── styles.py
└── data/
    └── learning_tree.db
```

## 6. How the hierarchy works

```text
Skill
  └── Sub-Branch
        └── Topic
```

Example:

```text
Python
 ├── Fundamentals
 │    ├── Variables
 │    ├── Lists
 │    └── Loops
 └── Advanced Python
      ├── OOP
      └── Decorators
```

## 7. Progress calculation

Topic progress is stored between 0 and 100.

Sub-branch progress:

```text
average(topic progress)
```

Skill progress:

```text
average(sub-branch progress)
```

Overall progress:

```text
average(skill progress)
```

Empty branches are treated as 0%.

## 8. Important note about the first prototype

The interactive tree uses `streamlit-agraph`. If your environment cannot install or render that package, the application automatically falls back to a hierarchical view.

The next development iteration can replace the graph with a custom React/SVG canvas for more Civilization-like behavior such as:

- manually positioning nodes
- prerequisite arrows
- animated unlock paths
- node glow
- zoom/pan
- collapsible branches
- richer hover cards
- drag-and-drop tree editing

## 9. Suggested next features

1. User accounts
2. Multiple learning roadmaps
3. Custom node positions
4. Prerequisite rules
5. Unlock animations
6. Learning streaks
7. XP and levels
8. Achievements
9. Resource links
10. Notes and revision tracking
11. Calendar integration
12. AI-generated learning roadmaps
