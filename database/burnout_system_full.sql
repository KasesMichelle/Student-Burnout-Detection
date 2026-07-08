DROP DATABASE IF EXISTS burnout_system;
CREATE DATABASE burnout_system;

USE burnout_system;

DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS counselors;
DROP TABLE IF EXISTS questions;
DROP TABLE IF EXISTS login_audit;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS recommendations;
DROP TABLE IF EXISTS assessment_responses;
DROP TABLE IF EXISTS burnout_assessments;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Student','Admin') DEFAULT 'Student',
    status ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE burnout_assessments (
    assessment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    assessment_date DATE NOT NULL,
    burnout_score DECIMAL(5,2),
    burnout_level ENUM('Low','Moderate','High') NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE assessment_responses (
    response_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL,
    study_hours DECIMAL(4,1),
    sleep_hours DECIMAL(4,1),
    stress_level INT,
    workload INT,
    motivation_level INT,
    FOREIGN KEY (assessment_id) REFERENCES burnout_assessments(assessment_id) ON DELETE CASCADE
);

CREATE TABLE recommendations (
    recommendation_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL,
    category VARCHAR(30) NOT NULL DEFAULT 'general',
    title VARCHAR(120) NOT NULL DEFAULT '',
    recommendation_text TEXT NOT NULL,
    FOREIGN KEY (assessment_id) REFERENCES burnout_assessments(assessment_id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    status ENUM('Unread','Read') DEFAULT 'Unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    generated_by INT NOT NULL,
    report_type VARCHAR(100),
    generated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (generated_by) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE login_audit (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    login_time DATETIME,
    logout_time DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL
);

CREATE TABLE counselors (
    counselor_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    title VARCHAR(100) NOT NULL,
    specialty VARCHAR(150) NOT NULL,
    available_days VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE appointments (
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
    UNIQUE KEY unique_booking (counselor_id, appointment_date, time_slot)
);

INSERT INTO users (full_name, email, password, role) VALUES
('Admin User', 'admin@burnout.com', '$2b$10$03CGmK9nxj9iaJA416B/ze4M71wLrGElyow9ES3gTn2/sQ54GfT.S', 'Admin'),
('Kases Michelle', 'kases@student.com', '$2b$10$92ck7bO8q64CmbFWGZ1zfewMUtYDCH6QnRL/GvfewAUI9YPexH.0u', 'Student');

INSERT INTO counselors (full_name, title, specialty, available_days) VALUES
('Dr. Amina Odhiambo', 'Senior Counselling Psychologist', 'Academic stress and burnout recovery', 'Mon, Wed, Fri'),
('Mr. Brian Mwangi', 'Student Wellness Counsellor', 'Time management and study-life balance', 'Tue, Thu'),
('Ms. Wanjiru Njeri', 'Mental Health Counsellor', 'Anxiety, sleep problems and low mood', 'Mon, Tue, Thu'),
('Dr. Peter Otieno', 'Clinical Psychologist', 'Severe stress and crisis support', 'Wed, Fri');

INSERT INTO questions (question_text) VALUES
('How many hours do you sleep per night?'),
('How many hours do you study or work per day?'),
('How stressed do you feel daily on a scale of 1 to 10?'),
('How heavy is your workload on a scale of 1 to 10?'),
('How motivated do you feel on a scale of 1 to 10?');
