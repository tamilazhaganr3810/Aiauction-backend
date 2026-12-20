-- Additive migration: User Behaviour Tracking table for AI Auction
-- Safe to run multiple times; does not modify or drop any existing tables or columns.

CREATE TABLE IF NOT EXISTS `user_auction_views` (
  `view_id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `auction_id` int(11) NOT NULL,
  `category` varchar(100) NOT NULL,
  `auction_title` varchar(255) NOT NULL,
  `viewed_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`view_id`),
  KEY `idx_user_viewed_at` (`user_id`, `viewed_at`),
  KEY `idx_user_category` (`user_id`, `category`),
  KEY `idx_auction_id` (`auction_id`),
  CONSTRAINT `fk_views_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_views_auction` FOREIGN KEY (`auction_id`) REFERENCES `auctions` (`auction_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
