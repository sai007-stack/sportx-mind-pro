// Ambient declaration for the Deno runtime `process.env` shim used at request time
// inside MCP tool handlers. These files are bundled by the mcpPlugin into a Deno
// edge function; they are not executed in the browser bundle.
declare const process: { env: Record<string, string | undefined> };
