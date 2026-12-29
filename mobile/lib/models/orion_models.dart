class UserProfile {
  const UserProfile({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
    required this.status,
    required this.createdAt,
    required this.lastActiveAt,
    required this.courseCompletedAt,
  });

  final String id;
  final String email;
  final String? fullName;
  final String role;
  final String status;
  final DateTime? createdAt;
  final DateTime? lastActiveAt;
  final DateTime? courseCompletedAt;

  bool get isSuspended => status == 'suspended';
  bool get isAdmin => role == 'admin';

  String get displayName {
    final trimmed = fullName?.trim();
    if (trimmed != null && trimmed.isNotEmpty) {
      return trimmed;
    }
    return email.split('@').first;
  }

  factory UserProfile.fromMap(Map<String, dynamic> map) {
    return UserProfile(
      id: map['id']?.toString() ?? '',
      email: map['email']?.toString() ?? '',
      fullName: map['full_name']?.toString(),
      role: map['role']?.toString() ?? 'student',
      status: map['status']?.toString() ?? 'active',
      createdAt: _parseDate(map['created_at']),
      lastActiveAt: _parseDate(map['last_active_at']),
      courseCompletedAt: _parseDate(map['course_completed_at']),
    );
  }
}

class CourseInfo {
  const CourseInfo({
    required this.id,
    required this.slug,
    required this.title,
    required this.description,
    required this.levelRange,
  });

  final String id;
  final String slug;
  final String title;
  final String description;
  final String levelRange;

  factory CourseInfo.fromMap(Map<String, dynamic> map) {
    return CourseInfo(
      id: map['id']?.toString() ?? '',
      slug: map['slug']?.toString() ?? '',
      title: map['title']?.toString() ?? '',
      description: map['description']?.toString() ?? '',
      levelRange: map['level_range']?.toString() ?? 'Zero to Advanced',
    );
  }
}

class LabSummary {
  const LabSummary({
    required this.id,
    required this.slug,
    required this.title,
    required this.labType,
  });

  final String id;
  final String slug;
  final String title;
  final String labType;
}

class CourseLessonItem {
  const CourseLessonItem({
    required this.id,
    required this.moduleId,
    required this.slug,
    required this.title,
    required this.contentMarkdown,
    required this.keyTakeaways,
    required this.orderIndex,
    required this.moduleNumber,
    required this.moduleTitle,
    required this.phaseTitle,
    required this.estimatedMinutes,
  });

  final String id;
  final String moduleId;
  final String slug;
  final String title;
  final String contentMarkdown;
  final List<String> keyTakeaways;
  final int orderIndex;
  final int moduleNumber;
  final String moduleTitle;
  final String phaseTitle;
  final int estimatedMinutes;
}

class CourseModuleItem {
  const CourseModuleItem({
    required this.id,
    required this.phaseTitle,
    required this.moduleNumber,
    required this.title,
    required this.summary,
    required this.estimatedMinutes,
    required this.lessons,
    required this.labs,
  });

  final String id;
  final String phaseTitle;
  final int moduleNumber;
  final String title;
  final String summary;
  final int estimatedMinutes;
  final List<CourseLessonItem> lessons;
  final List<LabSummary> labs;
}

class CoursePhaseGroup {
  const CoursePhaseGroup({
    required this.phaseTitle,
    required this.modules,
    required this.totalMinutes,
  });

  final String phaseTitle;
  final List<CourseModuleItem> modules;
  final int totalMinutes;
}

class CourseHubSnapshot {
  const CourseHubSnapshot({
    required this.course,
    required this.phases,
    required this.allLessons,
    required this.completedLessonIds,
    required this.courseCompletedAt,
    required this.isSignedIn,
  });

  final CourseInfo course;
  final List<CoursePhaseGroup> phases;
  final List<CourseLessonItem> allLessons;
  final Set<String> completedLessonIds;
  final DateTime? courseCompletedAt;
  final bool isSignedIn;

  int get totalLessons => allLessons.length;

  int get completedCount =>
      allLessons.where((l) => completedLessonIds.contains(l.id)).length;

  int get totalMinutes =>
      phases.fold<int>(0, (sum, phase) => sum + phase.totalMinutes);

  double get progressFraction =>
      totalLessons > 0 ? completedCount / totalLessons : 0;

  bool get isCourseCompleted =>
      courseCompletedAt != null ||
      (totalLessons > 0 && completedCount >= totalLessons);

  CourseLessonItem? get nextLesson {
    for (final lesson in allLessons) {
      if (!completedLessonIds.contains(lesson.id)) {
        return lesson;
      }
    }
    return allLessons.isNotEmpty ? allLessons.first : null;
  }
}

class TopicItem {
  const TopicItem({
    required this.id,
    required this.slug,
    required this.title,
    required this.summary,
    required this.contentMarkdown,
    required this.tags,
    required this.readCount,
    required this.relatedLessonId,
  });

  final String id;
  final String slug;
  final String title;
  final String summary;
  final String contentMarkdown;
  final List<String> tags;
  final int readCount;
  final String? relatedLessonId;

  factory TopicItem.fromMap(Map<String, dynamic> map) {
    final rawTags = map['tags'];
    final tags = rawTags is List
        ? rawTags.map((item) => item.toString()).toList()
        : <String>[];
    final rawCount = map['read_count'];
    return TopicItem(
      id: map['id']?.toString() ?? '',
      slug: map['slug']?.toString() ?? '',
      title: map['title']?.toString() ?? '',
      summary: map['summary']?.toString() ?? '',
      contentMarkdown: map['content_markdown']?.toString() ?? '',
      tags: tags,
      readCount: rawCount is num ? rawCount.toInt() : 0,
      relatedLessonId: map['related_lesson_id']?.toString(),
    );
  }
}

class RecentTopicRead {
  const RecentTopicRead({required this.topic, required this.lastReadAt});

  final TopicItem topic;
  final DateTime? lastReadAt;
}

class LabAttemptItem {
  const LabAttemptItem({
    required this.labId,
    required this.passed,
    required this.score,
    required this.attemptsCount,
    required this.lastAttemptedAt,
  });

  final String labId;
  final bool passed;
  final int score;
  final int attemptsCount;
  final DateTime? lastAttemptedAt;

  factory LabAttemptItem.fromMap(Map<String, dynamic> map) {
    final rawScore = map['score'];
    final rawCount = map['attempts_count'];
    return LabAttemptItem(
      labId: map['lab_id']?.toString() ?? '',
      passed: map['passed'] == true,
      score: rawScore is num ? rawScore.toInt() : 0,
      attemptsCount: rawCount is num ? rawCount.toInt() : 1,
      lastAttemptedAt: _parseDate(map['last_attempted_at']),
    );
  }
}

class PracticeLabItem {
  const PracticeLabItem({
    required this.id,
    required this.moduleId,
    required this.slug,
    required this.title,
    required this.labType,
    required this.instructionsMarkdown,
    required this.config,
    required this.moduleNumber,
    required this.moduleTitle,
    required this.phaseTitle,
    required this.attempt,
  });

  final String id;
  final String moduleId;
  final String slug;
  final String title;
  final String labType;
  final String instructionsMarkdown;
  final Map<String, dynamic> config;
  final int moduleNumber;
  final String moduleTitle;
  final String phaseTitle;
  final LabAttemptItem? attempt;

  String get typeLabel {
    switch (labType) {
      case 'subnetting':
        return 'Subnetting Drill';
      case 'packet_flow':
        return 'Packet Flow';
      case 'cli_terminal':
        return 'CLI Challenge';
      case 'ctf':
        return 'Flag Challenge';
      case 'quiz':
        return 'Scenario Quiz';
      default:
        return 'Practice Lab';
    }
  }
}

DateTime? _parseDate(Object? raw) {
  if (raw == null) return null;
  if (raw is DateTime) return raw;
  return DateTime.tryParse(raw.toString());
}

String formatShortDate(DateTime? date) {
  if (date == null) return 'Unknown';
  const months = <String>[
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  final local = date.toLocal();
  return '${months[local.month - 1]} ${local.day}, ${local.year}';
}

String formatRelativeDay(DateTime? date) {
  if (date == null) return 'Recently';
  final local = date.toLocal();
  final now = DateTime.now();
  final today = DateTime(now.year, now.month, now.day);
  final target = DateTime(local.year, local.month, local.day);
  final diffDays = today.difference(target).inDays;
  if (diffDays <= 0) return 'Today';
  if (diffDays == 1) return 'Yesterday';
  if (diffDays < 30) return '$diffDays days ago';
  return formatShortDate(local);
}
