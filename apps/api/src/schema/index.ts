import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"
import gql from "graphql-tag"

// Resolve the path to schema.graphql relative to this file
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const schemaPath = resolve(__dirname, "schema.graphql")

// Read the SDL from the .graphql file (separate file = better tooling, syntax highlighting)
const schemaString = readFileSync(schemaPath, "utf-8")

export const typeDefs = gql(schemaString)
