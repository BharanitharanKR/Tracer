#!/usr/bin/env node

// Tracer CLI Entry Point
import { main } from "./cli";
import { getExitCodeForError } from "./exitCodes";
import { writeError } from "./io";

// Run CLI when executed directly
void main().catch((error) => {
  writeError({
    message: `Error: ${error instanceof Error ? error.message : String(error)}`,
  });
  process.exit(getExitCodeForError(error));
});
