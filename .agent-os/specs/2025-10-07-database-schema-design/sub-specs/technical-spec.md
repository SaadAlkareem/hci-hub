# Technical Specification

This is the technical specification for the spec detailed in @.agent-os/specs/2025-10-07-database-schema-design/spec.md

## Technical Requirements

### Database Platform
- Use Supabase PostgreSQL as the primary database system
- Leverage Supabase's built-in auth.users table for authentication, extend with custom profile table
- Enable Row Level Security (RLS) policies for all tables to ensure data access control
- Use UUID primary keys for all entities to ensure uniqueness across distributed systems

### Schema Design Principles
- Normalize data to 3NF to minimize redundancy while maintaining query performance
- Use foreign key constraints with CASCADE delete for dependent entities
- Implement timestamps (created_at, updated_at) on all tables using PostgreSQL triggers
- Use ENUM types for ISO 9241-210 phases and method types for data consistency
- Index foreign keys and frequently queried columns (user_id, project_id, phase)

### Type Safety Integration
- Generate TypeScript types from Supabase schema using `supabase gen types typescript`
- Export generated types from `@/types/database.types.ts` for application-wide usage
- Use Supabase client with typed queries to ensure compile-time type checking
- Create helper types for common query patterns (project with personas, etc.)

### Data Validation
- Implement CHECK constraints for required fields at database level
- Use NOT NULL constraints for mandatory columns
- Add unique constraints where appropriate (e.g., method names within library)
- Validate JSON fields structure using PostgreSQL JSON schema validation where applicable

### Migration Strategy
- Create Supabase migration files in `supabase/migrations/` directory
- Use incremental migration approach with timestamped files
- Include rollback SQL in migration comments for reversibility
- Test migrations on local Supabase instance before production deployment

### Performance Considerations
- Add indexes on foreign keys (project_id, user_id, method_id)
- Create composite indexes for common query patterns (project_id + phase)
- Use JSONB for flexible metadata fields with GIN indexes for efficient querying
- Consider materialized views for complex aggregations in future phases

## External Dependencies

No new external dependencies are required for this specification. The implementation uses:

- **Supabase SDK** (already installed) - Database client and type generation
- **PostgreSQL** (via Supabase) - Core database system
- **TypeScript** (already configured) - Type definitions from schema
