# Database Migration Verification & Testing

## Step 1: Verify Migrations in Supabase Dashboard

Go to your Supabase dashboard and run these verification queries:

### Check All Tables Exist
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN ('profiles', 'projects', 'methods', 'personas', 'user_stories')
ORDER BY table_name;
```

**Expected Result:** 5 rows showing all table names

### Check ENUM Types Exist
```sql
SELECT typname, enumlabel
FROM pg_type
JOIN pg_enum ON pg_type.oid = pg_enum.enumtypid
WHERE typname IN ('iso_phase', 'method_type')
ORDER BY typname, enumlabel;
```

**Expected Result:** Shows all enum values for both types

### Check RLS is Enabled
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('profiles', 'projects', 'methods', 'personas', 'user_stories')
ORDER BY tablename;
```

**Expected Result:** All tables should show `rowsecurity = true`

### Check Indexes
```sql
SELECT tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename IN ('projects', 'methods', 'personas', 'user_stories')
ORDER BY tablename, indexname;
```

**Expected Result:** Multiple indexes per table

## Step 2: Test API Endpoints

### Option A: Using the Development Server

1. Start your development server:
```bash
npm run dev
```

2. Use an API client (Postman, Thunder Client, or curl) to test endpoints

### Option B: Quick Test with curl

#### 1. First, get your auth token
Log in through your app and get the access token from browser DevTools:
- Open DevTools → Application → Cookies
- Find `sb-access-token` or similar
- Copy the token value

#### 2. Test GET /api/projects
```bash
curl -X GET http://localhost:3000/api/projects \
  -H "Cookie: sb-access-token=YOUR_TOKEN_HERE"
```

Expected: `{"data":[],"error":null}` (empty array if no projects yet)

#### 3. Test POST /api/projects
```bash
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -H "Cookie: sb-access-token=YOUR_TOKEN_HERE" \
  -d '{
    "name": "My First HCI Project",
    "description": "Test project for HCI Hub",
    "current_phase": "understand_context"
  }'
```

Expected: Returns the created project with an ID

#### 4. Test GET /api/methods
```bash
curl -X GET http://localhost:3000/api/methods \
  -H "Cookie: sb-access-token=YOUR_TOKEN_HERE"
```

Expected: `{"data":[],"error":null}` (empty until you seed methods)

#### 5. Test GET /api/profile
```bash
curl -X GET http://localhost:3000/api/profile \
  -H "Cookie: sb-access-token=YOUR_TOKEN_HERE"
```

Expected: Returns your profile data

## Step 3: Seed Sample Data (Optional)

### Add a Test Method to the Methods Table

In Supabase Dashboard → SQL Editor:

```sql
INSERT INTO public.methods (name, description, phase, required_materials, expected_outcomes, type)
VALUES (
  'User Interviews',
  'Conduct one-on-one interviews with users to understand their needs, behaviors, and pain points.',
  'understand_context',
  ARRAY['Interview guide', 'Recording device', 'Note-taking tools'],
  ARRAY['User insights', 'Pain points identified', 'User needs documentation'],
  'external'
);
```

Now test `GET /api/methods` again - you should see this method!

## Step 4: End-to-End Test Scenario

Try this complete workflow:

1. **Create a project** (POST /api/projects)
2. **Get the project ID** from response
3. **Create a persona** (POST /api/projects/{projectId}/personas)
   ```json
   {
     "phase": "understand_context",
     "name": "Sarah Student",
     "age": 24,
     "occupation": "Master's Student",
     "bio": "Studying HCI and needs help managing design projects",
     "goals": ["Complete projects on time", "Follow ISO standards"],
     "pain_points": ["No structured tool", "Confusing process"]
   }
   ```
4. **Get the persona ID** from response
5. **Create a user story** (POST /api/projects/{projectId}/user-stories)
   ```json
   {
     "phase": "specify_requirements",
     "persona_id": "PERSONA_ID_HERE",
     "title": "Project Dashboard View",
     "user_type": "HCI student",
     "action": "view all my projects in one place",
     "benefit": "I can quickly access and manage my work",
     "acceptance_criteria": ["Shows all projects", "Displays current phase", "Quick access to details"]
   }
   ```
6. **List all personas** (GET /api/projects/{projectId}/personas)
7. **List all user stories** (GET /api/projects/{projectId}/user-stories)

## Common Issues & Solutions

### Issue: "Unauthorized" Error
**Solution:** Make sure you're passing the authentication cookie/token correctly

### Issue: "Project not found"
**Solution:** Verify the project belongs to your authenticated user

### Issue: Tables don't exist
**Solution:** Re-run migrations in order. Check for SQL errors in Supabase logs

### Issue: RLS Policy Errors
**Solution:** Verify your auth.uid() matches the user_id in projects table

## Success Criteria ✅

You'll know everything is working when:
- ✅ All 5 tables exist in Supabase
- ✅ You can create a project via API
- ✅ You can create a persona for that project
- ✅ You can create a user story linked to the persona
- ✅ GET endpoints return your data correctly
- ✅ You can update and delete entities
- ✅ You CANNOT access other users' data (RLS working)

## Next Steps After Verification

1. **Update roadmap** - Mark "Database Schema Design" as complete
2. **Build UI components** - Create React components that use these APIs
3. **Seed methods data** - Add the full HCI methods library
4. **Set up testing** - Add Jest/Vitest for automated tests
5. **Move to next feature** - Continue with "Project Creation & Management" UI
