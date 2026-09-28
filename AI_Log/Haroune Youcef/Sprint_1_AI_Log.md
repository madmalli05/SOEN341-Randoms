# Sprint 1 AI Usage Log

**Team member:** Haroune Youcef  
**Sprint:** 1  
**Project:** CareerConnect (github.com/madmalli05/SOEN341-Randoms)


## AI-001 Understand how to develop a registration/authentification system

**Task ID/Title:**  registration/authentication
**Date:**  2026-09-28
**Purpose of AI Use:** Research    
**AI Tool:**  ChatGPT
**Related Issue/PR/File:** US-01: Register an account 
**Responsible Person:**  Haroune Youcef

### Complete prompt or chat link

```text
Using react/typescript, node.js and mangoDB, I want to create a registration process for a project, what steps should I take to achieve it
```

### Relevant AI response

```text
A typical flow is:

React/TypeScript
      ↓
Registration form
      ↓
POST /api/auth/register
      ↓
Node.js / Express
      ↓
Validate input
      ↓
Hash password
      ↓
MongoDB
      ↓
Create user
      ↓
Return success / authentication token
      ↓
React redirects to dashboard
```

```text
Set up the project structure

my-project/
│
├── client/                 # React + TypeScript
│   ├── src/
│   │   ├── pages/
│   │   │   └── Register.tsx
│   │   ├── components/
│   │   ├── services/
│   │   │   └── auth.ts
│   │   └── App.tsx
│
└── server/                 # Node.js + Express + TypeScript
    ├── src/
    │   ├── models/
    │   │   └── User.ts
    │   ├── routes/
    │   │   └── auth.ts
    │   ├── controllers/
    │   │   └── authController.ts
    │   ├── middleware/
    │   └── server.ts
    └── .env
```

```text
POST /api/auth/register

             ↓

Validate input
             ↓
Email already exists?
       /             \
     YES              NO
      ↓                ↓
   409 error       Hash password
                       ↓
                  MongoDB insert
                       ↓
                  Authenticate
                       ↓
                  201 Created
```

### Decision

Accepted 

### Reflection

From the chatGPT response, I know how to go about building the registration form.