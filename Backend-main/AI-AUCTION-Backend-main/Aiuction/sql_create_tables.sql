-- SQL: tables for AIuction app additions
-- Run this on your `aiuction_db` (e.g., via phpMyAdmin or mysql CLI)

-- Migration: simplify auctions table to only keep fields used by the app
-- Drop unused pricing/date columns if they exist, and add event_date/event_time/contact_info if missing
ALTER TABLE `auctions`
  DROP COLUMN IF EXISTS `end_date`,
  DROP COLUMN IF EXISTS `start_price`,
  DROP COLUMN IF EXISTS `current_price`,
  ADD COLUMN IF NOT EXISTS `event_date` DATE DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `event_time` TIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `contact_info` VARCHAR(255) DEFAULT NULL;

-- Table: auctions (canonical definition for new installs)
CREATE TABLE IF NOT EXISTS `auctions` (
  `auction_id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `description` text,
  `category` varchar(100) DEFAULT NULL,
  `event_date` date DEFAULT NULL,
  `event_time` time DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `contact_info` varchar(255) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `status` enum('Pending','Active','Closed') NOT NULL DEFAULT 'Pending',
  `created_by` int(11) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`auction_id`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`),
  KEY `idx_created_by` (`created_by`),
  CONSTRAINT `fk_auctions_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Example seed rows (updated to simplified schema)
INSERT INTO `auctions` (`title`,`description`,`category`,`event_date`,`event_time`,`location`,`contact_info`,`image_url`,`status`,`created_by`) VALUES
('Vintage Ferrari 250 GT','Classic red Ferrari in good condition','car','2025-12-05','10:00:00','Los Angeles, CA','+1-555-000-1234','/images/ferrari.jpg','Active',1),
('Antique Oak Table','Solid oak dining table, 1800s','furniture','2025-12-06','09:00:00','Portland, OR','+1-555-222-3333','/images/oak_table.jpg','Pending',3);

-- Migration: add category column to feedback so feedback can reference a category instead of a specific auction
ALTER TABLE `feedback` ADD COLUMN IF NOT EXISTS `category` VARCHAR(100) DEFAULT NULL;
