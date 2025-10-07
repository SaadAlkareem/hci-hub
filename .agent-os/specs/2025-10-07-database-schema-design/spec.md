# Spec Requirements Document

> Spec: Database Schema Design
> Created: 2025-10-07

## Overview

Design and implement the core database schema for HCI Hub including entities for Projects, Users, Methods, Personas, and User Stories with proper relationships and constraints. This foundational schema will support all MVP features and enable structured storage of HCI project artifacts following ISO 9241-210 standards.

## User Stories

### Project Data Management

As an HCI student, I want my project data to be stored in a structured database, so that all my personas, user stories, and project artifacts are properly organized and retrievable.

When a user creates a new project, the system stores project metadata including name, description, current ISO 9241-210 phase, and timestamps. All related entities (personas, user stories, methods used) are linked to this project through foreign key relationships, ensuring data integrity and enabling efficient queries for project dashboards and reports.

### Method Discovery and Selection

As an HCI student, I want to browse a database of HCI methods with detailed metadata, so that I can select appropriate methods for my current project phase.

The system maintains a comprehensive method library with categorized entries including phase applicability, required materials, expected outcomes, and whether the method is internal (built-in tool) or external (reference). Students can filter methods by ISO 9241-210 phase and view all relevant details to make informed decisions about which methodologies to apply.

### Persona and User Story Linkage

As an HCI student, I want my personas and user stories to be linked to specific project phases, so that I can track which artifacts belong to each stage of my HCD process.

When creating personas or user stories, the system associates them with both the parent project and the specific ISO 9241-210 phase during which they were created. This enables phase-specific views, progress tracking, and ensures proper documentation alignment with the iterative design process.

## Spec Scope

1. **User Profile Schema** - Extend Supabase Auth with user profile table containing display name, avatar, and preferences
2. **Project Entity** - Core project table with metadata, ISO 9241-210 phase tracking, and ownership relationships
3. **Method Library Schema** - Comprehensive HCI methods catalog with phase, materials, outcomes, and type classification
4. **Persona Schema** - Structured persona storage with demographics, goals, pain points, and photo attachments
5. **User Story Schema** - User story table with standard format fields, acceptance criteria, and phase linkage

## Out of Scope

- Migration scripts for existing data (this is a new implementation)
- Data seeding for the method library (will be handled separately)
- File storage implementation details (Supabase Storage is already configured)
- Real-time collaboration subscriptions (Phase 3 feature)
- Team/workspace multi-tenancy (Phase 3 feature)

## Expected Deliverable

1. Complete Supabase schema with all tables, relationships, foreign keys, and constraints defined and migrated
2. TypeScript types generated from the database schema for type-safe queries throughout the application
3. Database documentation showing entity relationships and explaining the schema design decisions
