# 🔐 Supabase Configuration Reference

## Project Details

### Connection Information
```
Project URL: https://vrfyjirddfdnwuffzqhb.supabase.co
Project ID: vrfyjirddfdnwuffzqhb
Database Host: db.vrfyjirddfdnwuffzqhb.supabase.co
Database Port: 5432
Database Name: postgres
```

### API Keys

**Anon/Public Key** (Client-side, already configured in app.js):
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZyZnlqaXJkZGZkbnd1ZmZ6cWhiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk5MDYwNjMsImV4cCI6MjA3NTQ4MjA2M30.glgJwI2yIqUFG8ZtWJk2esxGdXw6nFp5eQ8aANbRAvE
```

**Service Role Key** (Server-side only, never expose in frontend):
```
sb_secret_x3yRWF_zxOYKtnzFwxhFcA_9nn_6Rdf
```

### PostgreSQL Connection String
```
postgresql://postgres:Maayoubm235152!?@db.vrfyjirddfdnwuffzqhb.supabase.co:5432/postgres
```

## Security Notes

### ⚠️ Important Security Reminders

1. **Anon Key**: Safe to use in client-side code (already in `js/app.js`)
2. **Service Key**: NEVER expose in frontend code, use only on secure servers
3. **Database Password**: Keep private, don't share publicly
4. **Row Level Security**: Currently set to allow all operations (for testing only)

### 🔒 Production Security Checklist

Before going to production, complete these steps:

- [ ] **Enable User Authentication**
  - Set up Supabase Auth
  - Add login/signup functionality
  - Store user sessions securely

- [ ] **Update RLS Policies**
  - Remove the "Allow all operations" policy
  - Create user-specific policies
  - Test policies thoroughly

- [ ] **Add User Association**
  - Add `user_id` column to tasks table
  - Link tasks to authenticated users
  - Ensure users only see their own tasks

- [ ] **Secure API Keys**
  - Move service key to environment variables
  - Never commit keys to version control
  - Rotate keys if exposed

- [ ] **Set Up Rate Limiting**
  - Configure Supabase rate limits
  - Monitor API usage
  - Set up alerts for unusual activity

## Database Schema

### Current Tables

#### `tasks` Table

| Column | Type | Constraints | Default | Description |
|--------|------|-------------|---------|-------------|
| id | UUID | PRIMARY KEY | gen_random_uuid() | Unique identifier |
| title | TEXT | NOT NULL | - | Task title |
| description | TEXT | - | - | Task description |
| priority | TEXT | - | 'medium' | Priority level |
| status | TEXT | - | 'pending' | Task status |
| created_at | TIMESTAMPTZ | - | NOW() | Creation time |
| updated_at | TIMESTAMPTZ | - | NOW() | Last update time |

### Indexes (Recommended for Production)

Add these indexes to improve performance:

```sql
-- Speed up queries by status
CREATE INDEX idx_tasks_status ON tasks(status);

-- Speed up queries by priority
CREATE INDEX idx_tasks_priority ON tasks(priority);

-- Speed up date-based queries
CREATE INDEX idx_tasks_created_at ON tasks(created_at DESC);

-- For future user-specific queries
-- CREATE INDEX idx_tasks_user_id ON tasks(user_id);
```

## API Endpoints Reference

### REST API Base URL
```
https://vrfyjirddfdnwuffzqhb.supabase.co/rest/v1
```

### Common Operations

#### List all tasks
```
GET /rest/v1/tasks
Headers:
  - apikey: {anon_key}
  - Authorization: Bearer {anon_key}
```

#### Create task
```
POST /rest/v1/tasks
Headers:
  - apikey: {anon_key}
  - Authorization: Bearer {anon_key}
  - Content-Type: application/json
Body: {
  "title": "Task title",
  "description": "Description",
  "priority": "medium",
  "status": "pending"
}
```

#### Update task
```
PATCH /rest/v1/tasks?id=eq.{task_id}
Headers:
  - apikey: {anon_key}
  - Authorization: Bearer {anon_key}
  - Content-Type: application/json
Body: {
  "title": "Updated title",
  "status": "completed"
}
```

#### Delete task
```
DELETE /rest/v1/tasks?id=eq.{task_id}
Headers:
  - apikey: {anon_key}
  - Authorization: Bearer {anon_key}
```

## Real-time Configuration

The application uses Supabase Real-time for live updates.

### Channel Subscription
```javascript
supabase
    .channel('tasks-changes')
    .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'tasks' },
        callback
    )
    .subscribe();
```

### Events
- `INSERT`: New task created
- `UPDATE`: Task modified
- `DELETE`: Task removed

## Environment Variables (for Server-side)

If you need to use the service key on a backend server:

```env
SUPABASE_URL=https://vrfyjirddfdnwuffzqhb.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=sb_secret_x3yRWF_zxOYKtnzFwxhFcA_9nn_6Rdf
DATABASE_URL=postgresql://postgres:Maayoubm235152!?@db.vrfyjirddfdnwuffzqhb.supabase.co:5432/postgres
```

## Backup and Monitoring

### Daily Tasks
- [ ] Check Supabase dashboard for errors
- [ ] Monitor API usage and quotas
- [ ] Review database size and performance

### Weekly Tasks
- [ ] Export database backup
- [ ] Review user activity logs
- [ ] Check for security updates

### Monthly Tasks
- [ ] Audit RLS policies
- [ ] Review API key usage
- [ ] Optimize database indexes
- [ ] Clean up old/unused data

## Support Resources

- **Supabase Dashboard**: https://app.supabase.com/project/vrfyjirddfdnwuffzqhb
- **Documentation**: https://supabase.com/docs
- **Community**: https://github.com/supabase/supabase/discussions
- **Status**: https://status.supabase.com

---

**Last Updated**: November 2024  
**Configuration Status**: Development/Testing
