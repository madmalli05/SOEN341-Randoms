# Team Process

## Workflow

1. Refine and approve the user story or task.
2. Confirm it is sufficiently defined before implementation.
3. Break it into tasks when necessary.
4. Record the owner, priority, estimate, and target date when confirmed.
5. Move the item to In Progress on the GitHub Project when work begins.
6. Create an Issue-linked branch for implementation work.
7. Implement in small, traceable commits.
8. Add or update relevant tests and documentation.
9. Open a pull request.
10. Complete applicable automated checks and teammate review.
11. Merge after the required validation and review are satisfied.
12. Update the GitHub Project status and supporting records to reflect the result.

## Project-board statuses

The existing GitHub Project for CareerConnect is configured and linked to the repository:

https://github.com/users/madmalli05/projects/1

Current Project statuses:

- Todo
- In Progress
- Done

The Project status should reflect the current state of the work. A `Done` status should be supported by the validation and review evidence required by the corresponding Issue.

## Branch and review strategy

- `main` should remain demonstrable.
- Work should be completed on short-lived, Issue-linked branches where applicable.
- Direct feature commits to `main` are discouraged.
- Pull requests require teammate review.
- The author does not count as their own reviewer.
- Unresolved review comments or failing required checks should be addressed before merge.
- Merge strategy should follow the repository's current GitHub configuration and team practice.
- Branch protection must not be described as enforced unless it has been verified in the repository settings.

## Roles

Roles may rotate as needed during the project. Current Sprint 1 responsibilities are:

| Responsibility | Member |
|---|---|
| Sprint coordinator | Tudor Mafteuta |
| Repository/review coordinator | David Ungureanu |
| Requirements and planning coordinator | Maliheh Sharafi |
| Testing and quality | David Ungureanu |
| Demonstration coordinator | David Ungureanu |
| Registration/Login development | Haroune Youcef |
| Profile Management/Resume Upload development | Ahmad Malli |

Amal Farhane and Soudabeh Zabihi-Torbati joined after the initial Sprint 1 task distribution. The team decided not to assign them Sprint 1 tasks.

## Communication and records

- Record confirmed decisions in the appropriate project documentation.
- Record actual meetings in `docs/meetings/`.
- Do not create meeting records for discussions or agreements that did not occur.
- Use GitHub Issues and the GitHub Project to track work and status.
- Use pull-request comments and reviews for code/documentation review.
- Record completed contributions using verifiable repository evidence.
- Record material AI assistance in the responsible member's personal AI log.
- Do not record planned work as a completed contribution.
