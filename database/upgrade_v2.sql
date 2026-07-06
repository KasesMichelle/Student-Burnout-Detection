-- ============================================================
-- BURNOUT SYSTEM DATABASE UPGRADE V2
-- Run this AFTER burnout_system.sql in MySQL Workbench.
-- Open this file, click the lightning bolt, refresh Schemas.
-- ============================================================

USE burnout_system;

-- ============================================================
-- 1. CLEAN THE FAKE SEED DATA
-- The original script inserted an 82.50 assessment for user 2.
-- This caused old assessments to appear for accounts.
-- ============================================================
DELETE FROM notifications WHERE user_id = 2 AND message = 'Your burnout score indicates a high risk level.';
DELETE FROM recommendations WHERE assessment_id = 1;
DELETE FROM assessment_responses WHERE assessment_id = 1;
DELETE FROM burnout_assessments WHERE assessment_id = 1;

-- ============================================================
-- 2. UPGRADE RECOMMENDATIONS TABLE
-- Each assessment now stores several targeted tips.
-- category drives the icon shown on the frontend.
-- Categories: sleep, breathing, workload, motivation, focus, support
-- ============================================================
ALTER TABLE recommendations
  ADD COLUMN category VARCHAR(30) NOT NULL DEFAULT 'general' AFTER assessment_id,
  ADD COLUMN title VARCHAR(120) NOT NULL DEFAULT '' AFTER category;

-- ============================================================
-- 3. COUNSELORS TABLE
-- Staff a student books through the Counsellor page.
-- ============================================================
CREATE TABLE IF NOT EXISTS counselors (
    counselor_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    title VARCHAR(100) NOT NULL,
    specialty VARCHAR(150) NOT NULL,
    available_days VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO counselors (full_name, title, specialty, available_days) VALUES
('Dr. Amina Odhiambo', 'Senior Counselling Psychologist', 'Academic stress and burnout recovery', 'Mon, Wed, Fri'),
('Mr. Brian Mwangi', 'Student Wellness Counsellor', 'Time management and study-life balance', 'Tue, Thu'),
('Ms. Wanjiru Njeri', 'Mental Health Counsellor', 'Anxiety, sleep problems and low mood', 'Mon, Tue, Thu'),
('Dr. Peter Otieno', 'Clinical Psychologist', 'Severe stress and crisis support', 'Wed, Fri');

-- ============================================================
-- 4. APPOINTMENTS TABLE
-- Links a student to a counselor with a date and time slot.
-- ============================================================
CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    counselor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    time_slot ENUM('09:00','10:00','11:00','12:00','14:00','15:00','16:00') NOT NULL,
    reason TEXT,
    status ENUM('Pending','Confirmed','Completed','Cancelled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES counselors(counselor_id) ON DELETE CASCADE,

    -- one student cannot double-book the same slot
    UNIQUE KEY unique_booking (counselor_id, appointment_date, time_slot)
);

-- ============================================================
-- 5. VERIFY
-- ============================================================
-- SELECT * FROM counselors;
-- SELECT * FROM appointments;
-- DESCRIBE recommendations;
