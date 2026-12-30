# Rank E: learn AI by playing

A phone-first game for students in classes 9 to 12. You start at rank E, walk into six gates and tame the wild machine inside each one. Swords do nothing. You win by training or steering a small AI.

**Play it:** open `game/index.html` in a browser. There is nothing to install.

| Gate | Topic | What you do |
| --- | --- | --- |
| E | Learning from examples | Label creatures and choose training data for a nearest-neighbour model |
| D | Predicting the next word | Pick sentences so a word-pair model says the target line |
| C | Bad data and bias | Remove poisoned labels, then fix a model that is unfair to some groups |
| B | Neurons and networks | Set weights by hand, then wire two neurons to solve XOR |
| A | Learning from rewards | Place rewards for a Q-learning runner and stop it farming a coin |
| S | Working with AI wisely | Write clear prompts, catch made-up claims, decide when not to trust AI |

Each gate has three floors, and the third is a boss. Clearing floors earns XP, levels, stat points and ranks. Progress is saved in the browser on that device. There are no accounts and nothing is collected.

The models in gates E, D, C, B and A really run in the browser. Gate S does not call a live chatbot: its picture maker fills in missing details at random, and its claims are written in advance.

```text
game/
  index.html
  css/style.css
  js/ai.js        models and puzzles, no screen code
  js/content.js   all wording: lessons, claims, questions
  js/art.js       characters and scenes, drawn as SVG
  js/floors.js    the 18 floors
  js/app.js       progress, XP, screens
  tests/          node --test game/tests/*.test.js
```

The earlier Streamlit skill tracker is unchanged and described below.

---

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
