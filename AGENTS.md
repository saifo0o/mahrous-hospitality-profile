# Project Architecture Rules

- Route database schema changes through Lovable Database migrations; Drizzle Kit owns migration tracking so production schema history stays reproducible.
- Store scheduled-function credentials in service-role-only storage and have cron jobs read them at execution time, so automation stays private without embedding secrets in code.