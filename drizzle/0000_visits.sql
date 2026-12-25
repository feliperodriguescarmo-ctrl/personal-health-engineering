CREATE TABLE visits (
  visit_id TEXT PRIMARY KEY NOT NULL,
  visited_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX visits_visited_at ON visits (visited_at);
