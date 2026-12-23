# NurseDesk

A MERN application for nursing staff to manage rooms, tasks, leave and contacts. When a nurse's leave is approved, their pending tasks are automatically given to other available nurses.

## Problem
When a nurse goes on leave, their tasks must be redistributed by hand, and some can be missed. NurseDesk does this automatically and records each move.

## Features
- Login with two roles: head nurse and nurse
- Room status: available, occupied, cleaning
- Task assignment and completion
- Leave requests with approval or rejection
- Automatic task reassignment on approved leave
- Doctor and nurse contact directory with search
- Rule-based assistant for tasks, free rooms, leave and contact numbers

## How auto-allotment works
1. Find the pending tasks within the approved leave dates.
2. Skip nurses who are on approved leave.
3. Give each task to the nurse with the fewest tasks on that date (ties go by name).
4. If no nurse is free, mark the task `unassigned`.
5. Record the move in the task history.

## Technologies
MongoDB, Express.js, React (Vite), Node.js, Mongoose, JSON Web Tokens, bcryptjs

## Architecture
```
React (client) -> Express API (server) -> MongoDB
```
The server is split into `routes`, `controllers`, `services`, `models`, `middleware` and `config`.

## Setup
Requirements: Node.js 22 or later, MongoDB running locally, Git.

```
git clone https://github.com/Stebin404/nursedesk.git
cd nursedesk/server
npm install
```
Copy `.env.example` to `.env` and fill in:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/nursedesk
JWT_SECRET=a_long_random_text
HEAD_EMAIL=head@nursedesk.test
HEAD_PASSWORD=your_password
```
Create the head nurse account:
```
node seed.js
```

## Run
Server:
```
cd server
npm run dev
```
Client, in a second terminal:
```
cd client
npm install
npm run dev
```
Open http://localhost:5173. New registrations are created as nurses.

## Testing
With the server running:
```
cd server
npm test
```
The tests cover login, role permissions, rooms, tasks, leave reassignment, the assistant and input validation. They expect a nurse `asha@example.com` with password `nurse123`, so register that account first. Tests add sample data, so use a development database.

## Screenshots
![Tasks](screenshots/tasks.png)
![Rooms](screenshots/rooms.png)
![Leave](screenshots/leave.png)
![Contacts](screenshots/contacts.png)
![Assistant](screenshots/assistant.png)

## AI development experience (Code0)
I used Code0 in VS Code to understand, review and improve parts of the project. I checked its suggestions by reading the code and running the tests.

| Task | What I asked | What I verified | Outcome |
|---|---|---|---|
| Refactoring | Move duplicated test code into a helper file | Ran `npm test` again | Shared code moved to `test-helper.js`; all 15 tests pass |
| Understanding | Explain `allotmentService.js` and list its edge cases | Compared the explanation with the code | Understood workload counting and tie-breaking; noted that reassignment has no transaction |
| Code review | Check `taskController.js` for validation and permission gaps | Checked `errorHandler.js` against its error claims | Bad IDs already return 400; noted two real gaps as limitations |

## Known limitations
- The assistant matches keywords and is not an AI model.
- Unassigned tasks cannot be reassigned from the screen yet.
- Reassignment is not wrapped in a database transaction, so a failure midway could leave it partly done.
- Tasks and rooms cannot be deleted from the app.
- There are no notifications or shift schedules.
- All data is made up; this is not for real patient information.
- Task dates are checked for format only, so an impossible date such as 2026-99-99 is accepted by the API.
- A nurse can change their completed task back to pending through the API.