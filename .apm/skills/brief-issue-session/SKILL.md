---
name: brief-issue-session
description: Use when the user asks for work on a Linear issue, or asks to start a session or spawn an agent for a task.
---

# Hand work to a new session

A new session knows nothing about this conversation, so the brief must stand on its own.

## 1. Look first

- Read the issue and its comments.
- Check the repository: fetch, note the `origin/main` commit and the open pull requests, and read the files that the work is likely to touch.

## 2. Write the brief

- Why the session exists: what the user asked for, in their words, and that this session is the one for that work.
- The issue link and its text.
- What you checked, and what you only infer.
- Known risks.
- Limits: what not to do, and which steps belong to the user.
- What counts as done, and what to report.
- To read the issue and its comments again before it reports the work as finished.

The repository is public: put no secrets or personal data in anything that the session is asked to commit.

## 3. Start it

Create a separate session, not a subagent, unless the user rules out a session. If you cannot create sessions, give the user the brief.

Report the session as unconfirmed until you have seen that it started.
