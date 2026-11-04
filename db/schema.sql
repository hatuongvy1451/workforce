
-- =====================================================
-- DATABASE SCHEMA + SAMPLE DATA
-- PostgreSQL
-- =====================================================

BEGIN;

-- =====================================================
-- 1. USERS
-- =====================================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('ADMIN','OWNER','WORKER','ACCOUNTANT')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 2. SKILLS
-- =====================================================
CREATE TABLE skills (
    id SERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL
);

-- =====================================================
-- 3. WORKERS
-- =====================================================
CREATE TABLE workers (
    id BIGSERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    user_id BIGINT UNIQUE REFERENCES users(id),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    area TEXT,
    status TEXT NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE','SUSPENDED')),
    deleted_at TIMESTAMPTZ
);

-- =====================================================
-- 4. WORKER_SKILLS
-- =====================================================
CREATE TABLE worker_skills (
    worker_id BIGINT REFERENCES workers(id),
    skill_id INT REFERENCES skills(id),
    PRIMARY KEY (worker_id, skill_id)
);

-- =====================================================
-- 5. COMPANIES
-- =====================================================
CREATE TABLE companies (
    id BIGSERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    tax_code TEXT UNIQUE,
    contact_name TEXT,
    email TEXT,
    phone TEXT,
    owner_user_id BIGINT REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE','INACTIVE')),
    deleted_at TIMESTAMPTZ
);

-- =====================================================
-- 6. SERVICE_PLANS
-- =====================================================
CREATE TABLE service_plans (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    cycle TEXT NOT NULL
        CHECK (cycle IN ('MONTH','QUARTER','YEAR')),
    price NUMERIC(18,0) NOT NULL CHECK (price >= 0)
);

-- =====================================================
-- 7. SUBSCRIPTIONS
-- =====================================================
CREATE TABLE subscriptions (
    id BIGSERIAL PRIMARY KEY,
    company_id BIGINT NOT NULL REFERENCES companies(id),
    plan_id INT NOT NULL REFERENCES service_plans(id),
    start_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE'
);

-- =====================================================
-- 8. SERVICE_TYPES
-- =====================================================
CREATE TABLE service_types (
    id SERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 9. TASKS
-- =====================================================
CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    company_id BIGINT REFERENCES companies(id),
    title TEXT NOT NULL,
    service_type_id INTEGER REFERENCES service_types(id),
    description TEXT,
    skill_id INT REFERENCES skills(id),
    location TEXT,
    start_date DATE,
    due_date DATE,
    priority TEXT NOT NULL DEFAULT 'NORMAL',
    status TEXT NOT NULL DEFAULT 'UNASSIGNED'
        CHECK (status IN ('UNASSIGNED','OPEN','ACCEPTED','REJECTED','CLOSED')),
    deleted_at TIMESTAMPTZ
);

-- =====================================================
-- 10. TASK_ASSIGNMENTS
-- =====================================================
CREATE TABLE task_assignments (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES tasks(id),
    worker_id BIGINT NOT NULL REFERENCES workers(id),
    assigned_by BIGINT REFERENCES users(id),
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ,
    end_reason TEXT
);

CREATE UNIQUE INDEX one_active_assignment
ON task_assignments(task_id, worker_id)
WHERE ended_at IS NULL;

-- =====================================================
-- 11. TASK_FEEDBACK
-- =====================================================
CREATE TABLE task_feedback (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES tasks(id),
    assignment_id BIGINT NOT NULL REFERENCES task_assignments(id),
    reason TEXT NOT NULL,
    content TEXT,
    status TEXT NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN','ACCEPTED','REJECTED','CLOSED')),
    resolution_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_by BIGINT REFERENCES users(id),
    resolved_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX one_open_feedback
ON task_feedback(assignment_id)
WHERE status = 'OPEN';

-- =====================================================
-- 12. TASK_HISTORY
-- =====================================================
CREATE TABLE task_history (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES tasks(id),
    actor_user_id BIGINT REFERENCES users(id),
    action TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 13. NOTIFICATIONS
-- =====================================================
CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    task_id BIGINT REFERENCES tasks(id),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    link TEXT,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 14. SUBSCRIPTION_INVOICES
-- =====================================================
CREATE TABLE subscription_invoices (
    id BIGSERIAL PRIMARY KEY,

    subscription_id BIGINT NOT NULL
        REFERENCES subscriptions(id),

    company_id BIGINT NOT NULL
        REFERENCES companies(id),

    billing_period_start DATE NOT NULL,
    billing_period_end DATE NOT NULL,

    amount_due NUMERIC(18, 0) NOT NULL
        CHECK (amount_due >= 0),

    amount_paid NUMERIC(18, 0) NOT NULL DEFAULT 0
        CHECK (amount_paid >= 0),

    status TEXT NOT NULL DEFAULT 'UNPAID'
        CHECK (status IN ('UNPAID', 'PARTIAL', 'PAID', 'OVERDUE')),

    due_date DATE NOT NULL,
    paid_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (
        subscription_id,
        billing_period_start,
        billing_period_end
    )
);

-- =====================================================
-- 15. PAYMENT_TRANSACTIONS
-- =====================================================
CREATE TABLE payment_transactions (
    id BIGSERIAL PRIMARY KEY,

    invoice_id BIGINT NOT NULL
        REFERENCES subscription_invoices(id),

    amount NUMERIC(18, 0) NOT NULL
        CHECK (amount > 0),

    payer_name TEXT,
    payer_reference TEXT,

    payment_method TEXT
        CHECK (
            payment_method IS NULL
            OR payment_method IN ('CASH', 'BANK_TRANSFER', 'OTHER')
        ),

    transaction_code TEXT,
    note TEXT,

    received_by BIGINT REFERENCES users(id),

    paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================================================
-- 16. SUBSCRIPTION INVOICE REMINDERS
-- Lưu lịch sử email nhắc hạn hóa đơn
-- =====================================================
CREATE TABLE subscription_invoice_reminders (
    id BIGSERIAL PRIMARY KEY,

    invoice_id BIGINT NOT NULL
        REFERENCES subscription_invoices(id)
        ON DELETE CASCADE,

    reminder_type TEXT NOT NULL
        CHECK (reminder_type IN ('DUE_SOON', 'OVERDUE')),

    -- Ngày hệ thống gửi email nhắc
    reminder_date DATE NOT NULL DEFAULT CURRENT_DATE,

    sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Không gửi trùng cùng loại nhắc cho cùng hóa đơn trong cùng ngày
    CONSTRAINT uq_invoice_reminder_type_date
        UNIQUE (invoice_id, reminder_type, reminder_date)
);

CREATE INDEX idx_subscription_invoice_reminders_invoice
ON subscription_invoice_reminders(invoice_id);

-- =====================================================
-- 17. TASK PAYMENT TRANSACTIONS
-- Khoản thu từ các công việc + thu định kỳ hóa đơn của doanh nghiệp
-- =====================================================
CREATE TABLE task_payment_transactions (
    id BIGSERIAL PRIMARY KEY,

    task_id BIGINT NOT NULL
        REFERENCES tasks(id),

    amount NUMERIC(18, 0) NOT NULL
        CHECK (amount > 0),

    payer_name TEXT,
    payer_reference TEXT,

    payment_method TEXT
        CHECK (
            payment_method IS NULL
            OR payment_method IN ('CASH', 'BANK_TRANSFER', 'OTHER')
        ),

    transaction_code TEXT,
    note TEXT,

    paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by BIGINT REFERENCES users(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_task_payment_transactions_task
ON task_payment_transactions(task_id);

CREATE INDEX idx_task_payment_transactions_paid_at
ON task_payment_transactions(paid_at);

-- =====================================================
-- 18. EXPENSE TRANSACTIONS
-- Khoản chi từ các công việc + phát sinh
-- =====================================================
CREATE TABLE expense_transactions (
    id BIGSERIAL PRIMARY KEY,

    task_id BIGINT NOT NULL
        REFERENCES tasks(id),

    code TEXT UNIQUE NOT NULL,

    category TEXT NOT NULL
        CHECK (
            category IN (
                'MATERIAL',
                'LABOR',
                'TRANSPORT',
                'EQUIPMENT',
                'OTHER'
            )
        ),

    title TEXT NOT NULL,
    amount NUMERIC(18, 0) NOT NULL
        CHECK (amount > 0),

    payment_method TEXT
        CHECK (
            payment_method IS NULL
            OR payment_method IN ('CASH', 'BANK_TRANSFER', 'OTHER')
        ),

    transaction_code TEXT,
    note TEXT,

    paid_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by BIGINT REFERENCES users(id),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_expense_transactions_task
ON expense_transactions(task_id);

CREATE INDEX idx_expense_transactions_paid_at
ON expense_transactions(paid_at);

-- =====================================================
-- SAMPLE DATA
-- =====================================================

-- =====================================================
-- 17. USERS
-- Password demo: cần thay bằng BCrypt hash hợp lệ
-- =====================================================
INSERT INTO users (id, email, password_hash, role, active)
VALUES
(1, 'admin@gmail.com', '$2b$10$4enGthfJbtVjfNIhjVIFnOZowaEEXPRIA/YUpoCN1sVE0SnUg62Qe', 'ADMIN', TRUE),
(2, 'owner1@gmail.com', '$2b$10$QE1VHGqT/RljBnzCfIYa6uTjXl6hRi3Qgd38HlruDUNfzL6ixBAU.', 'OWNER', TRUE),
(3, 'worker1@gmail.com', '$2b$10$zc/WAFDIZxGWZhybIgNpzeMJo71t5EJmeE6tEBjepyrjP6x6bMCKa', 'WORKER', TRUE),
(4, 'accountant@gmail.com', '$2b$10$2h6CM7.nlc.jYcu7EbVU5uUOA85QSAiUbiTuJpfIhp8QAlwgAVJSm', 'ACCOUNTANT', TRUE),
(5, 'worker2@gmail.com', '$2b$10$kn1oNfW3RHtS2vVohxH/cO/DW1ytI1Dgj3PigDXOkaDdlRWtkp9bq', 'WORKER', TRUE);

-- =====================================================
-- 18. SKILLS
-- =====================================================
INSERT INTO skills (id, code, name)
VALUES
(1, 'DIEN', 'Điện dân dụng'),
(2, 'NUOC', 'Lắp đặt đường nước'),
(3, 'SON', 'Sơn nhà'),
(4, 'MOC', 'Mộc và nội thất'),
(5, 'HAN', 'Hàn cơ khí'),
(6, 'VESINH', 'Vệ sinh công trình'),
(7, 'XAY', 'Xây dựng'),
(8, 'LAPDAT', 'Lắp đặt thiết bị');

-- =====================================================
-- 19. WORKERS
-- =====================================================
INSERT INTO workers
(id, code, user_id, full_name, phone, area, status)
VALUES
(1, 'W001', 3, 'Nguyễn Văn An', '0901234567', 'Bình Tân', 'ACTIVE'),
(2, 'W002', 5, 'Trần Văn Bình', '0912345678', 'Tân Phú', 'ACTIVE'),
(3, 'W003', NULL, 'Lê Văn Cường', '0923456789', 'Bình Chánh', 'ACTIVE'),
(4, 'W004', NULL, 'Phạm Văn Dũng', '0934567890', 'Quận 7', 'ACTIVE'),
(5, 'W005', NULL, 'Hoàng Văn Em', '0945678901', 'Bình Tân', 'SUSPENDED'),
(6, 'W006', NULL, 'Đặng Minh Phúc', '0956789012', 'Tân Bình', 'ACTIVE');

-- =====================================================
-- 20. WORKER_SKILLS
-- =====================================================
INSERT INTO worker_skills (worker_id, skill_id)
VALUES
(1, 1), (1, 2), (1, 8),
(2, 3), (2, 4), (2, 6),
(3, 1), (3, 3), (3, 5),
(4, 4), (4, 7), (4, 8),
(5, 2), (5, 6),
(6, 1), (6, 5), (6, 7);

-- =====================================================
-- 21. COMPANIES
-- =====================================================
INSERT INTO companies
(id, code, name, tax_code, contact_name, email, phone,
 owner_user_id, status)
VALUES
(1, 'C001', 'Công ty TNHH Xây dựng ABC',
 '0312345678', 'Nguyễn Hoàng Nam',
 'abc@gmail.com', '0901111222', 2, 'ACTIVE'),

(2, 'C002', 'Công ty Cổ phần Minh Phát',
 '0318765432', 'Trần Thị Lan',
 'minhphat@gmail.com', '0903333444', 2, 'ACTIVE'),

(3, 'C003', 'Công ty TNHH Nội thất An Phú',
 '0311112223', 'Lê Quốc Huy',
 'anphu@gmail.com', '0905555666', 2, 'ACTIVE'),

(4, 'C004', 'Công ty TNHH Cơ điện Thành Công',
 '0314445556', 'Phạm Minh Tuấn',
 'thanhcong@gmail.com', '0907777888', 2, 'INACTIVE');

-- =====================================================
-- 22. SERVICE_PLANS
-- =====================================================
INSERT INTO service_plans (id, name, cycle, price)
VALUES
(1, 'Gói cơ bản', 'MONTH', 1000000),
(2, 'Gói tiêu chuẩn', 'QUARTER', 2700000),
(3, 'Gói doanh nghiệp', 'YEAR', 10000000),
(4, 'Gói Premium', 'MONTH', 3000000);

-- =====================================================
-- 23. SUBSCRIPTIONS
-- =====================================================
INSERT INTO subscriptions
(id, company_id, plan_id, start_date, status)
VALUES
(1, 1, 2, '2026-10-01', 'ACTIVE'),
(2, 2, 3, '2026-09-15', 'ACTIVE'),
(3, 3, 1, '2026-10-10', 'ACTIVE'),
(4, 4, 4, '2026-08-01', 'EXPIRED');

-- =====================================================
-- 24. SERVICE_TYPES
-- =====================================================
INSERT INTO service_types (id, code, name, description)
VALUES
(1, 'DIEN', 'Điện', 'Thi công và sửa chữa hệ thống điện'),
(2, 'NUOC', 'Nước', 'Thi công và sửa chữa hệ thống nước'),
(3, 'DIEN_LANH', 'Điện lạnh', 'Lắp đặt và bảo trì thiết bị điện lạnh'),
(4, 'SUA_CHUA', 'Sửa chữa', 'Các công việc sửa chữa công trình'),
(5, 'KHAC', 'Khác', 'Các dịch vụ khác');

-- =====================================================
-- 25. TASKS
-- =====================================================
INSERT INTO tasks
(id, code, company_id, title, service_type_id, description, skill_id,
 location, start_date, due_date, priority, status)
VALUES
(1, 'T001', 1, 'Lắp đặt hệ thống điện', 1,
 'Thi công và kiểm tra hệ thống điện cho tầng 1.',
 1, 'Bình Tân, TP.HCM', '2026-10-28', '2026-11-02',
 'HIGH', 'OPEN'),

(2, 'T002', 1, 'Sơn tường văn phòng', 4,
 'Sơn lại toàn bộ tường văn phòng tầng 2.',
 3, 'Bình Tân, TP.HCM', '2026-10-29', '2026-11-05',
 'NORMAL', 'OPEN'),

(3, 'T003', 2, 'Sửa chữa đường nước', 2,
 'Kiểm tra và sửa chữa hệ thống cấp thoát nước.',
 2, 'Tân Phú, TP.HCM', '2026-10-30', '2026-11-03',
 'URGENT', 'UNASSIGNED'),

(4, 'T004', 2, 'Lắp đặt nội thất', 4,
 'Lắp đặt bàn ghế và tủ văn phòng.',
 4, 'Quận 7, TP.HCM', '2026-11-01', '2026-11-10',
 'LOW', 'UNASSIGNED'),

(5, 'T005', 3, 'Thi công hệ thống chiếu sáng', 1,
 'Lắp đặt đèn và hệ thống chiếu sáng văn phòng.',
 1, 'Quận 5, TP.HCM', '2026-11-02', '2026-11-06',
 'HIGH', 'UNASSIGNED'),

(6, 'T006', 3, 'Vệ sinh công trình', 5,
 'Vệ sinh tổng thể sau khi hoàn thiện công trình.',
 6, 'Quận 3, TP.HCM', '2026-11-03', '2026-11-05',
 'NORMAL', 'UNASSIGNED'),

(7, 'T007', 1, 'Hàn khung sắt', 4,
 'Gia công và hàn khung sắt cửa.',
 5, 'Bình Tân, TP.HCM', '2026-11-04', '2026-11-08',
 'HIGH', 'UNASSIGNED'),

(8, 'T008', 2, 'Xây tường ngăn', 4,
 'Xây tường ngăn khu vực văn phòng.',
 7, 'Tân Phú, TP.HCM', '2026-11-05', '2026-11-12',
 'NORMAL', 'UNASSIGNED');

-- =====================================================
-- 26. TASK_ASSIGNMENTS
-- =====================================================
INSERT INTO task_assignments
(id, task_id, worker_id, assigned_by, assigned_at, ended_at, end_reason)
VALUES
(1, 1, 1, 1, '2026-10-27 08:00:00', NULL, NULL),

(2, 2, 2, 1, '2026-10-28 09:00:00', NULL, NULL),

(3, 3, 3, 1, '2026-10-28 10:00:00',
 '2026-10-29 15:00:00', 'Công nhân xin rút khỏi công việc'),

(4, 4, 4, 1, '2026-10-28 11:00:00', NULL, NULL),

(5, 5, 6, 1, '2026-10-29 08:00:00', NULL, NULL);

-- =====================================================
-- 27. SUBSCRIPTION INVOICES
-- =====================================================
INSERT INTO subscription_invoices
(
    id,
    subscription_id,
    company_id,
    billing_period_start,
    billing_period_end,
    amount_due,
    amount_paid,
    status,
    due_date,
    paid_at
)
VALUES
-- ABC: Đã thanh toán, người ngoài thanh toán thay
(1, 1, 1, '2026-10-01', '2026-12-31',
 2700000, 2700000, 'PAID', '2026-10-10',
 '2026-10-08 10:30:00+07'),

-- ABC: Thanh toán một phần
(2, 1, 1, '2027-01-01', '2027-03-31',
 2700000, 1000000, 'PARTIAL', '2027-01-10', NULL),

-- Minh Phát: Đã thanh toán đủ
(3, 2, 2, '2026-09-15', '2027-09-14',
 10000000, 10000000, 'PAID', '2026-09-25',
 '2026-09-22 14:00:00+07'),

-- Minh Phát: Chưa thanh toán
(4, 2, 2, '2027-09-15', '2028-09-14',
 10000000, 0, 'UNPAID', '2027-09-25', NULL),

-- An Phú: Thanh toán hai lần
(5, 3, 3, '2026-10-10', '2026-11-09',
 1000000, 500000, 'PARTIAL', '2026-10-20', NULL),

-- An Phú: Chưa thanh toán
(6, 3, 3, '2026-11-10', '2026-12-09',
 1000000, 0, 'UNPAID', '2026-11-20', NULL),

-- Thành Công: Quá hạn
(7, 4, 4, '2026-08-01', '2026-08-31',
 3000000, 0, 'OVERDUE', '2026-08-10', NULL),

-- ABC: Đã thanh toán thay
(8, 1, 1, '2026-07-01', '2026-09-30',
 2700000, 2700000, 'PAID', '2026-07-10',
 '2026-07-09 09:00:00+07');


-- =====================================================
-- 28. PAYMENT TRANSACTIONS
-- =====================================================
INSERT INTO payment_transactions
(
    id,
    invoice_id,
    amount,
    payer_name,
    payer_reference,
    payment_method,
    transaction_code,
    note,
    received_by,
    paid_at
)
VALUES
-- INV-1: Nguyễn Văn B trả thay ABC
(1, 1, 2700000,
 'Nguyễn Văn B',
 '0123456789 - Vietcombank',
 'BANK_TRANSFER',
 'FT20261008001',
 'Thanh toán thay Công ty TNHH Xây dựng ABC',
 4,
 '2026-10-08 10:30:00+07'),

-- INV-2: ABC thanh toán một phần
(2, 2, 1000000,
 'Công ty TNHH Xây dựng ABC',
 'Tài khoản công ty',
 'BANK_TRANSFER',
 'FT20261201001',
 'Thanh toán trước một phần',
 4,
 '2026-12-01 09:00:00+07'),

-- INV-3: Đại diện Minh Phát thanh toán
(3, 3, 10000000,
 'Trần Thị Lan',
 'Đại diện Công ty Cổ phần Minh Phát',
 'BANK_TRANSFER',
 'FT20260922001',
 'Thanh toán phí dịch vụ năm',
 4,
 '2026-09-22 14:00:00+07'),

-- INV-5: Thanh toán lần 1
(4, 5, 300000,
 'Lê Quốc Huy',
 'Đại diện Công ty Nội thất An Phú',
 'BANK_TRANSFER',
 'FT20261015001',
 'Thanh toán lần đầu',
 4,
 '2026-10-15 10:00:00+07'),

-- INV-5: Thanh toán lần 2, người khác trả thay
(5, 5, 200000,
 'Nguyễn Văn B',
 '0123456789 - Vietcombank',
 'BANK_TRANSFER',
 'FT20261018001',
 'Thanh toán bổ sung thay Công ty An Phú',
 4,
 '2026-10-18 15:30:00+07'),

-- INV-8: Nguyễn Văn B trả thay ABC
(6, 8, 2700000,
 'Nguyễn Văn B',
 '0123456789 - Vietcombank',
 'BANK_TRANSFER',
 'FT20260709001',
 'Thanh toán thay Công ty ABC',
 4,
 '2026-07-09 09:00:00+07');

-- =====================================================
-- 29. TASK_FEEDBACK
-- =====================================================

-- =====================================================
-- 30. TASK_HISTORY
-- =====================================================

-- =====================================================
-- 31. RESET AUTO INCREMENT SEQUENCES
-- =====================================================
SELECT setval(pg_get_serial_sequence('users', 'id'), (SELECT MAX(id) FROM users));
SELECT setval(pg_get_serial_sequence('skills', 'id'), (SELECT MAX(id) FROM skills));
SELECT setval(pg_get_serial_sequence('workers', 'id'), (SELECT MAX(id) FROM workers));
SELECT setval(pg_get_serial_sequence('companies', 'id'), (SELECT MAX(id) FROM companies));
SELECT setval(pg_get_serial_sequence('service_plans', 'id'), (SELECT MAX(id) FROM service_plans));
SELECT setval(pg_get_serial_sequence('subscriptions', 'id'), (SELECT MAX(id) FROM subscriptions));
SELECT setval(pg_get_serial_sequence('service_types', 'id'), (SELECT MAX(id) FROM service_types));
SELECT setval(pg_get_serial_sequence('tasks', 'id'), (SELECT MAX(id) FROM tasks));
SELECT setval(pg_get_serial_sequence('task_assignments', 'id'), (SELECT MAX(id) FROM task_assignments));
SELECT setval(pg_get_serial_sequence('task_feedback', 'id'), (SELECT MAX(id) FROM task_feedback));
SELECT setval(pg_get_serial_sequence('task_history', 'id'), (SELECT MAX(id) FROM task_history));
SELECT setval(pg_get_serial_sequence('notifications', 'id'), (SELECT MAX(id) FROM notifications));
SELECT setval(pg_get_serial_sequence('subscription_invoices', 'id'), (SELECT MAX(id) FROM subscription_invoices));
SELECT setval(pg_get_serial_sequence('payment_transactions', 'id'), (SELECT MAX(id) FROM payment_transactions));
SELECT setval(
    pg_get_serial_sequence('subscription_invoice_reminders', 'id'),
    COALESCE((SELECT MAX(id) FROM subscription_invoice_reminders), 1),
    (SELECT MAX(id) IS NOT NULL FROM subscription_invoice_reminders)
);
SELECT setval(pg_get_serial_sequence('task_payment_transactions', 'id'), (SELECT MAX(id) FROM task_payment_transactions));
SELECT setval(pg_get_serial_sequence('expense_transactions', 'id'), (SELECT MAX(id) FROM expense_transactions));

COMMIT;

-- =====================================================
-- END SCHEMA + SAMPLE DATA
-- =====================================================
