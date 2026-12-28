-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 28, 2026 at 01:40 PM
-- Server version: 10.11.20-MariaDB
-- PHP Version: 8.6.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `madhaydesign`
--

-- --------------------------------------------------------

--
-- Table structure for table `menu_users`
--

CREATE TABLE `menu_users` (
  `id` int(11) NOT NULL,
  `menuId` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `menu_users`
--

INSERT INTO `menu_users` (`id`, `menuId`, `name`, `createdAt`, `updatedAt`) VALUES
(1, 3, 'john', '2026-12-28 05:26:33', '2026-12-28 05:26:33'),
(2, 51, 'john', '2026-12-28 05:50:44', '2026-12-28 05:50:44'),
(3, 1, 'john', '2026-12-28 10:46:12', '2026-12-28 10:46:12'),
(4, 2, 'elliot', '2026-12-28 10:47:09', '2026-12-28 10:47:09'),
(5, 4, 'walter', '2026-12-28 10:52:05', '2026-12-28 10:52:05');

-- --------------------------------------------------------

--
-- Table structure for table `permission_audits`
--

CREATE TABLE `permission_audits` (
  `id` int(11) NOT NULL,
  `departmentId` int(11) NOT NULL,
  `departmentName` varchar(255) NOT NULL,
  `roleId` int(11) NOT NULL,
  `menuId` int(11) NOT NULL,
  `userId` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `oldValue` tinyint(1) NOT NULL,
  `newValue` tinyint(1) NOT NULL,
  `createdAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `permission_audits`
--

INSERT INTO `permission_audits` (`id`, `departmentId`, `departmentName`, `roleId`, `menuId`, `userId`, `username`, `oldValue`, `newValue`, `createdAt`) VALUES
(1, 3, 'ADMINISTRATION', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(2, 2, 'ACCOUNTS', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(3, 4, 'ANIMATION', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(4, 6, 'BACK OFFICE', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(5, 5, 'ARCHITECTURE', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(6, 7, 'CLIENT', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(7, 15, 'CREATIVE', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(8, 8, 'EX-IN', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(9, 9, 'HUMAN RESOURCE', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(10, 10, 'INTERACTIVE', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:03:59'),
(11, 1, 'SOFTWARE', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:04:00'),
(12, 11, 'MARKETING', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:04:00'),
(13, 12, 'SCALE MODEL', 1, 1, 1, 'Test1', 0, 1, '2026-12-28 09:04:00'),
(14, 5, 'ARCHITECTURE', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(15, 2, 'ACCOUNTS', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(16, 4, 'ANIMATION', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(17, 7, 'CLIENT', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(18, 15, 'CREATIVE', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(19, 6, 'BACK OFFICE', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(20, 8, 'EX-IN', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(21, 9, 'HUMAN RESOURCE', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(22, 10, 'INTERACTIVE', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(23, 11, 'MARKETING', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(24, 12, 'SCALE MODEL', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(25, 1, 'SOFTWARE', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(26, 3, 'ADMINISTRATION', 1, 1, 1, 'Test1', 1, 0, '2026-12-28 09:08:52'),
(27, 3, 'ADMINISTRATION', 2, 1, 1, 'Test1', 1, 0, '2026-12-28 10:21:16'),
(28, 3, 'ADMINISTRATION', 1, 2, 1, 'Test1', 0, 1, '2026-12-28 10:22:26'),
(29, 2, 'ACCOUNTS', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(30, 3, 'ADMINISTRATION', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(31, 4, 'ANIMATION', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(32, 5, 'ARCHITECTURE', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(33, 7, 'CLIENT', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(34, 6, 'BACK OFFICE', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(35, 9, 'HUMAN RESOURCE', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(36, 15, 'CREATIVE', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(37, 8, 'EX-IN', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(38, 10, 'INTERACTIVE', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:21'),
(39, 11, 'MARKETING', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:22'),
(40, 12, 'SCALE MODEL', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:22'),
(41, 1, 'SOFTWARE', 2, 2, 1, 'Test1', 1, 0, '2026-12-28 10:40:22'),
(42, 2, 'ACCOUNTS', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(43, 4, 'ANIMATION', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(44, 6, 'BACK OFFICE', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(45, 3, 'ADMINISTRATION', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(46, 7, 'CLIENT', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(47, 5, 'ARCHITECTURE', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(48, 15, 'CREATIVE', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(49, 8, 'EX-IN', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(50, 9, 'HUMAN RESOURCE', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(51, 10, 'INTERACTIVE', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:05'),
(52, 11, 'MARKETING', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:06'),
(53, 12, 'SCALE MODEL', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:06'),
(54, 1, 'SOFTWARE', 3, 2, 1, 'Test1', 0, 1, '2026-12-28 11:00:06'),
(55, 4, 'ANIMATION', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(56, 2, 'ACCOUNTS', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(57, 5, 'ARCHITECTURE', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(58, 6, 'BACK OFFICE', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(59, 7, 'CLIENT', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(60, 3, 'ADMINISTRATION', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(61, 9, 'HUMAN RESOURCE', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(62, 15, 'CREATIVE', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(63, 8, 'EX-IN', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(64, 10, 'INTERACTIVE', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:16'),
(65, 11, 'MARKETING', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:17'),
(66, 12, 'SCALE MODEL', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:17'),
(67, 1, 'SOFTWARE', 3, 3, 1, 'Test1', 1, 0, '2026-12-28 11:03:17'),
(68, 5, 'ARCHITECTURE', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(69, 2, 'ACCOUNTS', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(70, 3, 'ADMINISTRATION', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(71, 6, 'BACK OFFICE', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(72, 7, 'CLIENT', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(73, 4, 'ANIMATION', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(74, 15, 'CREATIVE', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(75, 8, 'EX-IN', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(76, 9, 'HUMAN RESOURCE', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(77, 10, 'INTERACTIVE', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:35'),
(78, 11, 'MARKETING', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:36'),
(79, 1, 'SOFTWARE', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:36'),
(80, 12, 'SCALE MODEL', 3, 3, 2, 'surojitbera', 0, 1, '2026-12-28 11:05:36'),
(81, 7, 'CLIENT', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(82, 2, 'ACCOUNTS', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(83, 5, 'ARCHITECTURE', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(84, 4, 'ANIMATION', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(85, 3, 'ADMINISTRATION', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(86, 6, 'BACK OFFICE', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(87, 15, 'CREATIVE', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(88, 9, 'HUMAN RESOURCE', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(89, 8, 'EX-IN', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(90, 10, 'INTERACTIVE', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:47'),
(91, 11, 'MARKETING', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:48'),
(92, 12, 'SCALE MODEL', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:48'),
(93, 1, 'SOFTWARE', 2, 2, 2, 'surojitbera', 0, 1, '2026-12-28 11:09:48'),
(94, 2, 'ACCOUNTS', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(95, 4, 'ANIMATION', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(96, 5, 'ARCHITECTURE', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(97, 3, 'ADMINISTRATION', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(98, 7, 'CLIENT', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(99, 6, 'BACK OFFICE', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(100, 15, 'CREATIVE', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(101, 9, 'HUMAN RESOURCE', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(102, 8, 'EX-IN', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(103, 10, 'INTERACTIVE', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:52'),
(104, 1, 'SOFTWARE', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:53'),
(105, 11, 'MARKETING', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:53'),
(106, 12, 'SCALE MODEL', 1, 1, 3, 'Raktim', 0, 1, '2026-12-28 11:32:53'),
(107, 2, 'ACCOUNTS', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(108, 3, 'ADMINISTRATION', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(109, 4, 'ANIMATION', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(110, 5, 'ARCHITECTURE', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(111, 6, 'BACK OFFICE', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(112, 7, 'CLIENT', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(113, 15, 'CREATIVE', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(114, 8, 'EX-IN', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(115, 9, 'HUMAN RESOURCE', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(116, 10, 'INTERACTIVE', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:27'),
(117, 11, 'MARKETING', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:28'),
(118, 12, 'SCALE MODEL', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:28'),
(119, 1, 'SOFTWARE', 1, 4, 1, 'Test1', 0, 1, '2026-12-28 11:33:28'),
(120, 2, 'ACCOUNTS', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(121, 3, 'ADMINISTRATION', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(122, 4, 'ANIMATION', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(123, 5, 'ARCHITECTURE', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(124, 6, 'BACK OFFICE', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(125, 7, 'CLIENT', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(126, 15, 'CREATIVE', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(127, 8, 'EX-IN', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(128, 9, 'HUMAN RESOURCE', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:45'),
(129, 10, 'INTERACTIVE', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:46'),
(130, 11, 'MARKETING', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:46'),
(131, 12, 'SCALE MODEL', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:46'),
(132, 1, 'SOFTWARE', 1, 3, 1, 'Test1', 1, 0, '2026-12-28 11:58:46'),
(133, 3, 'ADMINISTRATION', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(134, 2, 'ACCOUNTS', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(135, 4, 'ANIMATION', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(136, 5, 'ARCHITECTURE', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(137, 7, 'CLIENT', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(138, 6, 'BACK OFFICE', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(139, 15, 'CREATIVE', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(140, 8, 'EX-IN', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(141, 9, 'HUMAN RESOURCE', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(142, 10, 'INTERACTIVE', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:27'),
(143, 11, 'MARKETING', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:28'),
(144, 12, 'SCALE MODEL', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:28'),
(145, 1, 'SOFTWARE', 1, 3, 1, 'Test1', 0, 1, '2026-12-28 12:00:28');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `createdAt`, `updatedAt`) VALUES
(1, 'Test1', '$2b$12$X8h9uaKm0Ut0Qi3TbPCDg.4bJP2jY1RNftIQbJxCJq5Crp8OFyw0C', '2026-12-28 08:23:59', '2026-12-28 08:23:59'),
(2, 'surojitbera', '$2b$12$Sxsr6EBhiHUnDAuMM6jGzOwmzQXChWY6OrhHTh3T1QXbwuiTPH3aK', '2026-12-28 11:04:59', '2026-12-28 11:04:59'),
(3, 'Raktim', '$2b$12$kKSUNOfEJT7ADVvYUsMO8OBYLSmTlw/egqnvKPIqDvPNtjTBnHxf.', '2026-12-28 11:23:30', '2026-12-28 11:23:30');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `menu_users`
--
ALTER TABLE `menu_users`
  ADD PRIMARY KEY (`id`),
  ADD KEY `menuId` (`menuId`);

--
-- Indexes for table `permission_audits`
--
ALTER TABLE `permission_audits`
  ADD PRIMARY KEY (`id`),
  ADD KEY `permission_audits_menu_id_role_id_department_id_id` (`menuId`,`roleId`,`departmentId`,`id`),
  ADD KEY `permission_audits_menu_id_role_id_id` (`menuId`,`roleId`,`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `menu_users`
--
ALTER TABLE `menu_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `permission_audits`
--
ALTER TABLE `permission_audits`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=146;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `menu_users`
--
ALTER TABLE `menu_users`
  ADD CONSTRAINT `menu_users_ibfk_1` FOREIGN KEY (`menuId`) REFERENCES `menus` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
