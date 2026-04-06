# TaskFlow - Live Coding Session

This is the TaskFlow codebase. Take a few minutes to get oriented, then work
through the two tickets below. Treat this like any other working day. Ask
questions if something is unclear, think out loud, and use whatever tools you
normally would.

---

## Getting Started

```bash
npm install
npm test          # run the full test suite
npm start         # Expo dev server (iOS / Android / Web)
```

Requires Node 20+. Use Expo Go or an iOS/Android simulator.

---

## Codebase Overview

| Layer                    | Location              |
| ------------------------ | --------------------- |
| Screens (Expo Router)    | `app/`                |
| Shared types             | `src/types/index.ts`  |
| Business logic / utils   | `src/utils/`          |
| Data hooks (React Query) | `src/hooks/`          |
| Local state (Zustand)    | `src/store/`          |
| Components               | `src/components/`     |
| Mock API                 | `src/services/api.ts` |

---

## Ticket 1 - Bug · TF-204

**Reported by:** Sandra (QA)
**Severity:** High
**Affects:** Task list screen

---

> **Steps to reproduce**
>
> 1. Open the app and go to the Tasks tab.
> 2. Tap the **Active** filter chip.
>
> **Expected result**
> Only tasks that are currently in progress (status = active) are shown.
>
> **Actual result**
> The list shows **completed** and **archived** tasks instead. Active tasks disappear.
>
> **Notes**
> The "All" filter works fine. "Completed" and "Archived" filters seem to have
> the same problem, each one shows everything *except* the tasks you would expect.
> Looks like the filter logic might be inverted somewhere.
>
> Tested on iPhone 15 Pro (iOS 17.2) and Pixel 7 (Android 14). Same behaviour
> on both. Reproducible 100% of the time.

**Technical directions**

- Run the test suite first. There is at least one failing test that is directly
  related to this bug and should point you in the right direction
- The fix is small, but make sure you understand the full data flow before
  changing anything
- Once fixed, confirm all tests pass and that no other filter behaviour regresses

---

## Ticket 2 - Feature · TF-187

**Written by:** Mihai (BA)
**Priority:** Medium
**Design:** Figma link *(use your own judgement for this session)*

---

> **Background**
>
> Users have been asking for a way to mark certain tasks as more urgent than
> others. At the moment everything in the list looks the same, so it is hard to
> know what to focus on first. We want to introduce a simple priority system.
>
> **User story**
>
> *As a TaskFlow user, I want to assign a priority level to my tasks so that I
> can quickly see which ones need my attention first.*
>
> **Acceptance criteria**
>
> - A task can be assigned one of three priority levels: **Low**, **Medium**,
>   or **High**.
> - Priority is optional, existing tasks without a priority should continue
>   to work normally.
> - The priority level is visible on the task card in the list view, so the
>   user does not have to open the task to see it.
> - The styling should make it easy to distinguish between the three levels at
>   a glance (e.g. colour or label; exact design TBD with the designer, use
>   your own judgement for now).
>
> **Out of scope for this ticket**
>
> - Filtering or sorting by priority (follow-up ticket TF-201)
> - Editing priority from the task detail screen (TF-202)
> - Setting priority when creating a new task (TF-203)
>
> **Open questions**
>
> - Should "no priority" display a placeholder or nothing at all? *Assumption:
>   show nothing, to avoid visual noise.*

**Technical directions**

- No need to build a create-task form. Seed a few tasks with different priority
  values directly in the mock API so you have something to work with right away
- Priority is optional, so make sure the type reflects that and existing code
  does not need to be touched beyond the type definition
- Keep the visual indicator consistent with the existing component patterns and
  use the colour tokens already defined in the codebase rather than hardcoding values
- Cover the new UI behaviour with at least one unit test

---

## What We Are Looking For

There is no trick here, we want to see how you normally work. That includes
how you read unfamiliar code, how you approach a bug, how you structure a
change, and how you communicate along the way.

When you are done (or if you run out of time), let us know:
- What you changed and why
- Anything you would do differently with more time
- Any questions or assumptions you made
