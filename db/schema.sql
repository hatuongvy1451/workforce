CREATE TABLE users (id BIGSERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('ADMIN','OWNER','WORKER','ACCOUNTANT')), active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE skills (id SERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL);
CREATE TABLE workers (id BIGSERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL, user_id BIGINT UNIQUE REFERENCES users(id),
  full_name TEXT NOT NULL, phone TEXT NOT NULL, area TEXT, status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SUSPENDED')), deleted_at TIMESTAMPTZ);
CREATE TABLE worker_skills (worker_id BIGINT REFERENCES workers(id), skill_id INT REFERENCES skills(id), PRIMARY KEY (worker_id, skill_id));
CREATE TABLE companies (id BIGSERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL, name TEXT NOT NULL, tax_code TEXT UNIQUE,
  contact_name TEXT, email TEXT, phone TEXT, owner_user_id BIGINT REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','INACTIVE')), deleted_at TIMESTAMPTZ);
CREATE TABLE service_plans (id SERIAL PRIMARY KEY, name TEXT NOT NULL, cycle TEXT NOT NULL CHECK (cycle IN ('MONTH','QUARTER','YEAR')),
  price NUMERIC(18,0) NOT NULL CHECK (price >= 0));
CREATE TABLE subscriptions (id BIGSERIAL PRIMARY KEY, company_id BIGINT NOT NULL REFERENCES companies(id), plan_id INT NOT NULL REFERENCES service_plans(id),
  start_date DATE NOT NULL, status TEXT NOT NULL DEFAULT 'ACTIVE');
CREATE TABLE tasks (id BIGSERIAL PRIMARY KEY, code TEXT UNIQUE NOT NULL, company_id BIGINT NOT NULL REFERENCES companies(id),
  title TEXT NOT NULL, description TEXT, skill_id INT REFERENCES skills(id), location TEXT, start_date DATE, due_date DATE,
  priority TEXT NOT NULL DEFAULT 'NORMAL', status TEXT NOT NULL DEFAULT 'UNASSIGNED', deleted_at TIMESTAMPTZ);
CREATE TABLE task_assignments (id BIGSERIAL PRIMARY KEY, task_id BIGINT NOT NULL REFERENCES tasks(id), worker_id BIGINT NOT NULL REFERENCES workers(id),
  assigned_by BIGINT REFERENCES users(id), assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(), ended_at TIMESTAMPTZ, end_reason TEXT);
CREATE UNIQUE INDEX one_active_assignment ON task_assignments(task_id, worker_id) WHERE ended_at IS NULL;
CREATE TABLE task_feedback (id BIGSERIAL PRIMARY KEY, task_id BIGINT NOT NULL REFERENCES tasks(id), assignment_id BIGINT NOT NULL REFERENCES task_assignments(id),
  reason TEXT NOT NULL, content TEXT, status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','ACCEPTED','REJECTED','CLOSED')),
  resolution_note TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), resolved_by BIGINT REFERENCES users(id), resolved_at TIMESTAMPTZ);
CREATE UNIQUE INDEX one_open_feedback ON task_feedback(assignment_id) WHERE status = 'OPEN';
CREATE TABLE task_history (id BIGSERIAL PRIMARY KEY, task_id BIGINT NOT NULL REFERENCES tasks(id), actor_user_id BIGINT REFERENCES users(id),