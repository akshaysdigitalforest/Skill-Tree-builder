# Rank E: learn AI by playing

A phone-first game for students in classes 9 to 12. You start at rank E, learn Python in the academy, then walk into thirteen gates and tame the wild machine inside each one. Swords do nothing. You win with code, and by training or steering a small AI.

**Play it:** open `game/index.html` in a browser. There is nothing to install.

## Python Academy

Eleven modules sit on the path between the Python gates. Each one goes: short film, lessons, exam, badge.

1. Welcome to Python
2. Variables and data types
3. Numbers and maths
4. Strings (`upper`, `lower`, `replace`, `strip`, `split`, slices, f-strings and more)
5. Making decisions
6. Loops
7. Lists and tuples
8. Dictionaries and sets
9. Functions
10. Classes and objects
11. Errors and debugging

A lesson explains one idea, runs it in an editor with a step-by-step view of the memory, then gives one task. An exam has six questions and needs five right. It can be retaken, and the questions change. The code lab is a free editor with the same memory view.

## The gates

| Part | Gate | Topic | What you do |
| --- | --- | --- | --- |
| 1 Python | E | Commands and variables | Program your hunter through a dungeon |
| 1 Python | E | if and else | Write rules that pass every test case |
| 1 Python | D | Loops | Solve stairs and spirals in a few lines |
| 1 Python | D | Lists and functions | Average, find the best, write `predict()` by hand |
| 2 AI | C | Learning from examples | Choose training data for a nearest-neighbour model |
| 2 AI | C | Predicting the next word | Pick sentences so a word-pair model says the target line |
| 2 AI | C | Bad data and bias | Remove poisoned labels, fix a model that is unfair to some groups |
| 2 AI | B | Neurons and networks | Set weights by hand, then wire two neurons to solve XOR |
| 2 AI | B | Learning from rewards | Place rewards for a Q-learning runner that farms a coin |
| 2 AI | B | Using AI wisely | Write clear prompts, catch made-up claims |
| 3 Many AIs | A | Types of AI | Match jobs to AIs, and know when plain code is better |
| 3 Many AIs | A | Linking AIs | Build pipelines and see errors multiply |
| 3 Many AIs | S | Agents | Choose tools, code the agent loop, add a human check |

Each gate has three floors, and the third is a boss. Clearing floors earns XP, levels, stat points and ranks. Students who know Python can take one test to skip Part 1. Progress is saved in the browser on that device. There are no accounts and nothing is collected.

The Python floors run on a small built-in interpreter (`py.js`) that covers the parts of the language the game teaches; its tests compare it with real Python. The models in the first five AI gates really run in the browser. The other floors are simulations and never call a live chatbot.

```text
game/
  index.html
  css/style.css
  js/py.js           the small Python runner
  js/levels.js       coding floors and how they are checked
  js/ai.js           AI models and puzzles for Part 2
  js/many.js         data and rules for Part 3
  js/academy.js      every academy lesson, task and exam question
  js/academy-ui.js   academy screens, toys, memory view, code lab
  js/art-academy.js  Pyro the guide and the badges
  js/film.js         plays the short films
  media/             the films (their source is in video/)
  js/content.js      all wording: parts, gates, lessons, questions
  js/art.js          characters and scenes, drawn as SVG
  js/floors.js       screens for Part 2
  js/floors-code.js  screens for Parts 1 and 3
  js/opening.js      the animated story opening
  js/app.js          progress, XP, screens
  tests/             node --test game/tests/*.test.js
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
