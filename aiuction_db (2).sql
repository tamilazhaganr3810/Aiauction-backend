-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 04, 2026 at 11:28 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `aiuction_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `auctions`
--

CREATE TABLE `auctions` (
  `auction_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `start_date` datetime DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `contact number` varchar(225) NOT NULL,
  `created_by` int(11) DEFAULT NULL,
  `status` varchar(225) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `price` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `auctions`
--

INSERT INTO `auctions` (`auction_id`, `title`, `description`, `category`, `start_date`, `location`, `image_url`, `contact number`, `created_by`, `status`, `is_active`, `created_at`, `price`) VALUES
(1, 'Apple iPhone 14 Pro Max - Updated', '256GB, Space Black, Updated description', 'Electronics', '2025-12-06 12:00:00', 'Chennai', 'https://images.unsplash.com/photo-1530319067432-f2a729c03db5', '', 3, '', 0, '2025-12-03 10:14:49', NULL),
(8, 'storm bikes', 'heaven of bikes', 'bike', '2025-12-27 08:00:00', 'Chennai', 'uploads/upload_1766727561_e881c6d3.jpg', '9794979400', 3, '', 1, '2025-12-26 11:09:21', NULL),
(9, 'flight cars', 'vintage cars', 'car', '2025-12-28 09:00:00', 'delhi', 'uploads/upload_1766727602_c803c62a.jpg', '9791830012', 3, '', 1, '2025-12-26 11:10:03', NULL),
(12, 'Carzzz Zone', 'All cars under good price', 'car', NULL, 'Anna Nagar, Chennai', 'images/uploads/upload_1767550052_a94c7fea.jpg', '9876543212', 3, 'Active', 1, '2026-01-04 23:37:32', NULL),
(13, 'Classic Bikes', 'Find your dreams here', 'bike', NULL, 'Mount road, Trichy', 'images/uploads/upload_1767550109_0cbdf466.jpg', '1234567891', 3, 'Active', 1, '2026-01-04 23:38:29', NULL),
(16, 'Electtt', 'one', 'Electronics', '2026-02-05 03:30:00', 'Bangalore', 'images/uploads/upload_1769792639_f0b7ffb7.jpg', '2580258025', 3, 'Active', 1, '2026-01-30 22:33:59', NULL),
(17, 'sample', 'bikes', 'Bike', '2026-04-03 09:47:00', 'zone', 'images/uploads/upload_1775189862_642cad15.jpg', '2323232323', 3, 'Active', 1, '2026-04-03 09:47:43', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

CREATE TABLE `feedback` (
  `feedback_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `auction_id` int(11) DEFAULT NULL,
  `rating` float NOT NULL,
  `comment` text DEFAULT NULL,
  `sentiment` varchar(10) DEFAULT NULL,
  `category` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_reviewed` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `feedback`
--

INSERT INTO `feedback` (`feedback_id`, `user_id`, `auction_id`, `rating`, `comment`, `sentiment`, `category`, `created_at`, `is_reviewed`) VALUES
(20, 4, NULL, 4, 'gggg', 'positive', 'bikes', '2026-01-01 18:17:52', 0),
(21, 4, NULL, 5, 'good', 'positive', 'electronics', '2026-01-02 19:51:00', 0),
(22, 4, NULL, 4, 'good', 'positive', 'electronics', '2026-01-04 17:41:42', 0),
(23, 7, NULL, 4, 'good', 'positive', 'car', '2026-01-30 17:04:42', 0),
(24, 7, NULL, 4, '', 'positive', 'car', '2026-04-03 04:02:07', 0),
(25, 7, NULL, 4, 'good', 'positive', 'car', '2026-04-03 04:16:09', 0),
(26, 7, NULL, 3, '', 'neutral', 'electronics', '2026-04-03 04:16:24', 0);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `notification_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `audience` varchar(50) DEFAULT 'All Users',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `is_active` tinyint(1) DEFAULT 1,
  `remind_enabled` tinyint(4) DEFAULT 0,
  `event_date` date DEFAULT NULL,
  `event_time` time DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`notification_id`, `title`, `message`, `audience`, `created_at`, `is_active`, `remind_enabled`, `event_date`, `event_time`) VALUES
(27, 'cars zoneee', 'Date : 04/01/2026\nTime : 07:21 pm\nLocation : Chennai', 'All Users', '2026-01-04 13:48:15', 1, 0, NULL, NULL),
(34, 'sample', 'admin', 'all', '2026-01-04 17:41:01', 1, 0, NULL, NULL),
(36, 'shehe', 'shehsh', 'all', '2026-01-04 18:02:15', 1, 0, NULL, NULL),
(38, 'hii', 'jii', 'all', '2026-01-30 07:45:28', 1, 0, '2026-01-31', '13:15:00'),
(39, 'New feedback', 'New feedback on: car — Rating: 4.0. good', 'admin', '2026-01-30 17:04:42', 1, 0, NULL, NULL),
(40, 'New feedback', 'New feedback on: car — Rating: 4.0. ', 'admin', '2026-04-03 04:02:07', 1, 0, NULL, NULL),
(41, 'New feedback', 'New feedback on: car — Rating: 4.0. good', 'admin', '2026-04-03 04:16:09', 1, 0, NULL, NULL),
(42, 'New feedback', 'New feedback on: electronics — Rating: 3.0. ', 'admin', '2026-04-03 04:16:24', 1, 0, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `notification_reminders`
--

CREATE TABLE `notification_reminders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `notification_id` int(11) NOT NULL,
  `reminder_enabled` tinyint(4) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(100) NOT NULL,
  `role` enum('admin','user') NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `profile_image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `name`, `email`, `password`, `role`, `is_active`, `created_at`, `profile_image`) VALUES
(3, 'System Admin', 'admin@example.com', 'admin123', 'admin', 1, '2025-12-03 08:46:31', NULL),
(4, 'anbuu', 'anbu@gmail.com', '$2y$10$tMY4GfDkvkz3A/SLdeaXcuRvVXLNBO1Y9h/J3/oISoih4uYbLhVC.', 'user', 1, '2025-12-23 10:38:14', 'uploads/profile_4_1766671290.jpg'),
(6, 'kishore', 'kishoredsouza007@gmail.com', 'sorry11', 'user', 1, '2025-12-24 01:31:38', 'uploads/profile_6_1769792080.jpg'),
(7, 'Tamill', 'tamil@gmail.com', 'tamil22', 'user', 1, '2026-01-30 22:25:47', NULL),
(8, 'kiss', 'kiss@gmail.com', 'kiss11', 'user', 1, '2026-04-03 09:49:54', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `auctions`
--
ALTER TABLE `auctions`
  ADD PRIMARY KEY (`auction_id`),
  ADD KEY `idx_category` (`category`),
  ADD KEY `idx_created_by` (`created_by`);

--
-- Indexes for table `feedback`
--
ALTER TABLE `feedback`
  ADD PRIMARY KEY (`feedback_id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `feedback_fk_auction` (`auction_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`notification_id`);

--
-- Indexes for table `notification_reminders`
--
ALTER TABLE `notification_reminders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`notification_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `auctions`
--
ALTER TABLE `auctions`
  MODIFY `auction_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `feedback`
--
ALTER TABLE `feedback`
  MODIFY `feedback_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `notification_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `notification_reminders`
--
ALTER TABLE `notification_reminders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `auctions`
--
ALTER TABLE `auctions`
  ADD CONSTRAINT `fk_auctions_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

--
-- Constraints for table `feedback`
--
ALTER TABLE `feedback`
  ADD CONSTRAINT `feedback_fk_auction` FOREIGN KEY (`auction_id`) REFERENCES `auctions` (`auction_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `feedback_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
