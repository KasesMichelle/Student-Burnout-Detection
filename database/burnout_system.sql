-- ==========================================
-- CREATE DATABASE
-- ==========================================
CREATE DATABASE IF NOT EXISTS burnout_system;

USE burnout_system;

-- ==========================================
-- USERS TABLE
-- ==========================================
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Student','Admin') DEFAULT 'Student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- BURNOUT ASSESSMENTS
-- ==========================================
CREATE TABLE burnout_assessments (
    assessment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    assessment_date DATE NOT NULL,
    burnout_score DECIMAL(5,2),
    burnout_level ENUM('Low','Moderate','High') NOT NULL,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- ==========================================
-- ASSESSMENT RESPONSES
-- ==========================================
CREATE TABLE assessment_responses (
    response_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL,

    study_hours DECIMAL(4,1),
    sleep_hours DECIMAL(4,1),
    stress_level INT,
    workload INT,
    motivation_level INT,

    FOREIGN KEY (assessment_id)
        REFERENCES burnout_assessments(assessment_id)
        ON DELETE CASCADE
);

-- ==========================================
-- RECOMMENDATIONS
-- ==========================================
CREATE TABLE recommendations (
    recommendation_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL,
    recommendation_text TEXT NOT NULL,

    FOREIGN KEY (assessment_id)
        REFERENCES burnout_assessments(assessment_id)
        ON DELETE CASCADE
);

-- ==========================================
-- NOTIFICATIONS
-- ==========================================
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    status ENUM('Unread','Read') DEFAULT 'Unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- ==========================================
-- REPORTS
-- ==========================================
CREATE TABLE reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    generated_by INT NOT NULL,
    report_type VARCHAR(100),
    generated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (generated_by)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- ==========================================
-- LOGIN AUDIT
-- ==========================================
CREATE TABLE login_audit (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    login_time DATETIME,
    logout_time DATETIME,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- ==========================================
-- SAMPLE DATA (CLEANED)
-- ==========================================
INSERT INTO users (full_name, email, password, role)
VALUES
('Admin User', 'admin@burnout.com', 'admin123', 'Admin'),
('Kases Michelle', 'kases@student.com', 'student123', 'Student');

INSERT INTO burnout_assessments (user_id, assessment_date, burnout_score, burnout_level)
VALUES
(2, '2026-07-01', 82.50, 'High');

INSERT INTO assessment_responses (
    assessment_id,
    study_hours,
    sleep_hours,
    stress_level,
    workload,
    motivation_level
)
VALUES
(1, 10, 4, 9, 8, 3);

INSERT INTO recommendations (assessment_id, recommendation_text)
VALUES
(1, 'Reduce workload, improve sleep schedule, and take regular breaks.');

INSERT INTO notifications (user_id, message)
VALUES
(2, 'Your burnout score indicates a high risk level.');

INSERT INTO reports (generated_by, report_type)
VALUES
(1, 'Monthly Burnout Report');

INSERT INTO login_audit (user_id, login_time, logout_time)
VALUES
(2, '2026-07-01 08:00:00', '2026-07-01 09:30:00');

CREATE TABLE IF NOT EXISTS questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL
);
INSERT INTO questions (question_text) VALUES
('How many hours do you sleep per night?'),
('How many hours do you study/work per day?'),
('How stressed do you feel daily (1-10)?'),
('How heavy is your workload (1-10)?'),
('How motivated do you feel (1-10)?');
