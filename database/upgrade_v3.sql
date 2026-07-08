-- ============================================================
-- BURNOUT SYSTEM DATABASE UPGRADE V3
-- Run this AFTER upgrade_v2.sql in MySQL Workbench.
-- Open this file, click the lightning bolt, refresh Schemas.
--
-- Adds account status so the admin can deactivate/reactivate
-- student accounts and students can deactivate their own.
-- ============================================================

USE burnout_system;

ALTER TABLE users
  ADD COLUMN status ENUM('Active','Inactive') NOT NULL DEFAULT 'Active' AFTER role;

-- ============================================================
-- VERIFY
-- ============================================================
-- DESCRIBE users;
-- SELECT user_id, full_name, role, status FROM users;
