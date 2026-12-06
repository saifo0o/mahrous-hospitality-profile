# Project Architecture Rules

- Route database schema changes through Lovable Database migrations; Drizzle Kit owns migration tracking so production schema history stays reproducible.