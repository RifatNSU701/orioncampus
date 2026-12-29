import 'package:supabase_flutter/supabase_flutter.dart';

import '../models/orion_models.dart';

const String kNetworkingCourseSlug = 'complete-networking-mastery';

class AdminOverviewSnapshot {
  const AdminOverviewSnapshot({
    required this.totalUsers,
    required this.activeUsers,
    required this.suspendedUsers,
    required this.completedUsers,
    required this.recentUsers,
  });

  final int totalUsers;
  final int activeUsers;
  final int suspendedUsers;
  final int completedUsers;
  final List<UserProfile> recentUsers;
}

class AccountSummarySnapshot {
  const AccountSummarySnapshot({
    required this.profile,
    required this.lessonsCompleted,
    required this.totalLessons,
    required this.labsPassed,
    required this.totalLabs,
  });

  final UserProfile profile;
  final int lessonsCompleted;
  final int totalLessons;
  final int labsPassed;
  final int totalLabs;

  bool get isCourseCompleted =>
      profile.courseCompletedAt != null ||
      (totalLessons > 0 && lessonsCompleted >= totalLessons);
}

class OrionRepository {
  OrionRepository({SupabaseClient? client})
    : _client = client ?? Supabase.instance.client;

  final SupabaseClient _client;

  User? get currentUser => _client.auth.currentUser;
  bool get isSignedIn => currentUser != null;

  Future<UserProfile?> fetchProfile(String userId) async {
    final row = await _client
        .from('profiles')
        .select(
          'id, email, full_name, role, status, created_at, last_active_at, course_completed_at',
        )
        .eq('id', userId)
        .maybeSingle();

    if (row == null) return null;
    return UserProfile.fromMap(row);
  }

  Future<void> touchLastActive(String userId) async {
    await _client
        .from('profiles')
        .update({'last_active_at': DateTime.now().toUtc().toIso8601String()})
        .eq('id', userId);
  }

  Future<CourseHubSnapshot> fetchCourseHub() async {
    final user = currentUser;

    final courseRow = await _client
        .from('courses')
        .select('id, slug, title, description, level_range')
        .eq('slug', kNetworkingCourseSlug)
        .eq('is_published', true)
        .maybeSingle();

    if (courseRow == null) {
      throw StateError(
        'The Networking course is not published yet. Please check back soon.',
      );
    }

    final course = CourseInfo.fromMap(courseRow);

    final moduleRows = await _client
        .from('modules')
        .select(
          'id, phase_title, module_number, title, summary, estimated_minutes',
        )
        .eq('course_id', course.id)
        .order('module_number', ascending: true);

    final moduleIds = moduleRows
        .map((row) => row['id']?.toString() ?? '')
        .where((id) => id.isNotEmpty)
        .toList();

    final lessonRows = moduleIds.isEmpty
        ? <Map<String, dynamic>>[]
        : await _client
              .from('lessons')
              .select('id, module_id, slug, title, order_index')
              .inFilter('module_id', moduleIds)
              .order('order_index', ascending: true);

    final labRows = moduleIds.isEmpty
        ? <Map<String, dynamic>>[]
        : await _client
              .from('labs_public')
              .select('id, module_id, slug, title, lab_type')
              .inFilter('module_id', moduleIds);

    final completedIds = <String>{};
    DateTime? courseCompletedAt;

    if (user != null) {
      final progressRows = await _client
          .from('user_lesson_progress')
          .select('lesson_id')
          .eq('user_id', user.id);

      for (final row in progressRows) {
        final id = row['lesson_id']?.toString();
        if (id != null && id.isNotEmpty) {
          completedIds.add(id);
        }
      }

      final profile = await fetchProfile(user.id);
      courseCompletedAt = profile?.courseCompletedAt;
    }

    final lessonsByModule = <String, List<Map<String, dynamic>>>{};
    for (final row in lessonRows) {
      final moduleId = row['module_id']?.toString() ?? '';
      lessonsByModule.putIfAbsent(moduleId, () => []).add(row);
    }

    final labsByModule = <String, List<LabSummary>>{};
    for (final row in labRows) {
      final moduleId = row['module_id']?.toString() ?? '';
      labsByModule
          .putIfAbsent(moduleId, () => [])
          .add(
            LabSummary(
              id: row['id']?.toString() ?? '',
              slug: row['slug']?.toString() ?? '',
              title: row['title']?.toString() ?? '',
              labType: row['lab_type']?.toString() ?? 'quiz',
            ),
          );
    }

    final phaseOrder = <String>[];
    final phaseModules = <String, List<CourseModuleItem>>{};
    final phaseMinutes = <String, int>{};
    final allLessons = <CourseLessonItem>[];

    for (final rawModule in moduleRows) {
      final moduleId = rawModule['id']?.toString() ?? '';
      final phaseTitle = rawModule['phase_title']?.toString() ?? 'Course Phase';
      final moduleNumber = rawModule['module_number'] is num
          ? (rawModule['module_number'] as num).toInt()
          : 0;
      final moduleTitle = rawModule['title']?.toString() ?? '';
      final summary = rawModule['summary']?.toString() ?? '';
      final estimatedMinutes = rawModule['estimated_minutes'] is num
          ? (rawModule['estimated_minutes'] as num).toInt()
          : 45;

      final rawLessons = lessonsByModule[moduleId] ?? <Map<String, dynamic>>[];
      final moduleLessons = rawLessons.map((lessonMap) {
        return CourseLessonItem(
          id: lessonMap['id']?.toString() ?? '',
          moduleId: moduleId,
          slug: lessonMap['slug']?.toString() ?? '',
          title: lessonMap['title']?.toString() ?? '',
          contentMarkdown: '',
          keyTakeaways: const <String>[],
          orderIndex: lessonMap['order_index'] is num
              ? (lessonMap['order_index'] as num).toInt()
              : 1,
          moduleNumber: moduleNumber,
          moduleTitle: moduleTitle,
          phaseTitle: phaseTitle,
          estimatedMinutes: estimatedMinutes,
        );
      }).toList();

      allLessons.addAll(moduleLessons);

      final moduleItem = CourseModuleItem(
        id: moduleId,
        phaseTitle: phaseTitle,
        moduleNumber: moduleNumber,
        title: moduleTitle,
        summary: summary,
        estimatedMinutes: estimatedMinutes,
        lessons: moduleLessons,
        labs: labsByModule[moduleId] ?? const <LabSummary>[],
      );

      if (!phaseModules.containsKey(phaseTitle)) {
        phaseOrder.add(phaseTitle);
        phaseModules[phaseTitle] = [];
        phaseMinutes[phaseTitle] = 0;
      }
      phaseModules[phaseTitle]!.add(moduleItem);
      phaseMinutes[phaseTitle] = phaseMinutes[phaseTitle]! + estimatedMinutes;
    }

    final validLessonIds = allLessons.map((l) => l.id).toSet();
    final filteredCompleted = completedIds.intersection(validLessonIds);

    final phases = phaseOrder
        .map(
          (title) => CoursePhaseGroup(
            phaseTitle: title,
            modules: phaseModules[title]!,
            totalMinutes: phaseMinutes[title]!,
          ),
        )
        .toList();

    return CourseHubSnapshot(
      course: course,
      phases: phases,
      allLessons: allLessons,
      completedLessonIds: filteredCompleted,
      courseCompletedAt: courseCompletedAt,
      isSignedIn: user != null,
    );
  }

  Future<CourseLessonItem> fetchLessonDetail(CourseLessonItem summary) async {
    final row = await _client
        .from('lessons')
        .select('id, content_markdown, key_takeaways')
        .eq('id', summary.id)
        .maybeSingle();

    if (row == null) {
      throw StateError('This lesson could not be found.');
    }

    final rawTakeaways = row['key_takeaways'];
    final takeaways = rawTakeaways is List
        ? rawTakeaways
              .whereType<Object>()
              .map((item) => item.toString())
              .where((text) => text.trim().isNotEmpty)
              .toList()
        : <String>[];

    return CourseLessonItem(
      id: summary.id,
      moduleId: summary.moduleId,
      slug: summary.slug,
      title: summary.title,
      contentMarkdown: row['content_markdown']?.toString() ?? '',
      keyTakeaways: takeaways,
      orderIndex: summary.orderIndex,
      moduleNumber: summary.moduleNumber,
      moduleTitle: summary.moduleTitle,
      phaseTitle: summary.phaseTitle,
      estimatedMinutes: summary.estimatedMinutes,
    );
  }

  Future<CourseLessonItem?> fetchLessonById(String lessonId) async {
    final row = await _client
        .from('lessons')
        .select('id, module_id, slug, title, order_index')
        .eq('id', lessonId)
        .maybeSingle();

    if (row == null) return null;

    final moduleId = row['module_id']?.toString() ?? '';
    final moduleRow = await _client
        .from('modules')
        .select('module_number, title, phase_title, estimated_minutes')
        .eq('id', moduleId)
        .maybeSingle();

    return CourseLessonItem(
      id: row['id']?.toString() ?? '',
      moduleId: moduleId,
      slug: row['slug']?.toString() ?? '',
      title: row['title']?.toString() ?? '',
      contentMarkdown: '',
      keyTakeaways: const <String>[],
      orderIndex: row['order_index'] is num
          ? (row['order_index'] as num).toInt()
          : 1,
      moduleNumber: moduleRow?['module_number'] is num
          ? (moduleRow!['module_number'] as num).toInt()
          : 0,
      moduleTitle: moduleRow?['title']?.toString() ?? '',
      phaseTitle: moduleRow?['phase_title']?.toString() ?? '',
      estimatedMinutes: moduleRow?['estimated_minutes'] is num
          ? (moduleRow!['estimated_minutes'] as num).toInt()
          : 45,
    );
  }

  Future<Set<String>> fetchCompletedLessonIds() async {
    final user = currentUser;
    if (user == null) return <String>{};

    final rows = await _client
        .from('user_lesson_progress')
        .select('lesson_id')
        .eq('user_id', user.id);

    return rows
        .map((row) => row['lesson_id']?.toString() ?? '')
        .where((id) => id.isNotEmpty)
        .toSet();
  }

  Future<bool> setLessonCompleted({
    required String lessonId,
    required bool completed,
    required List<String> allCourseLessonIds,
  }) async {
    final user = currentUser;
    if (user == null) {
      throw StateError('Please sign in to save your lesson progress.');
    }

    final nowIso = DateTime.now().toUtc().toIso8601String();

    if (completed) {
      await _client.from('user_lesson_progress').upsert({
        'user_id': user.id,
        'lesson_id': lessonId,
        'completed_at': nowIso,
      }, onConflict: 'user_id,lesson_id');
    } else {
      await _client
          .from('user_lesson_progress')
          .delete()
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId);
    }

    final completedSet = await fetchCompletedLessonIds();
    final courseIdSet = allCourseLessonIds.toSet();
    final completedCount = completedSet.intersection(courseIdSet).length;
    final courseCompleted =
        allCourseLessonIds.isNotEmpty &&
        completedCount >= allCourseLessonIds.length;

    await _client
        .from('profiles')
        .update({
          'last_active_at': nowIso,
          'course_completed_at': courseCompleted ? nowIso : null,
        })
        .eq('id', user.id);

    return courseCompleted;
  }

  Future<List<TopicItem>> fetchAllTopics() async {
    final rows = await _client
        .from('topics')
        .select(
          'id, slug, title, summary, content_markdown, tags, read_count, related_lesson_id',
        )
        .order('read_count', ascending: false);

    return rows.map(TopicItem.fromMap).toList();
  }

  Future<List<RecentTopicRead>> fetchRecentTopics() async {
    final user = currentUser;
    if (user == null) return const <RecentTopicRead>[];

    final rows = await _client
        .from('topic_reads')
        .select(
          'last_read_at, topics(id, slug, title, summary, content_markdown, tags, read_count, related_lesson_id)',
        )
        .eq('user_id', user.id)
        .order('last_read_at', ascending: false)
        .limit(8);

    final items = <RecentTopicRead>[];
    for (final row in rows) {
      final topicData = row['topics'];
      if (topicData is Map<String, dynamic>) {
        items.add(
          RecentTopicRead(
            topic: TopicItem.fromMap(topicData),
            lastReadAt: DateTime.tryParse(row['last_read_at']?.toString() ?? ''),
          ),
        );
      }
    }
    return items;
  }

  Future<void> recordTopicRead(String topicId) async {
    await _client.rpc('record_topic_read', params: {'p_topic_id': topicId});
  }

  Future<List<PracticeLabItem>> fetchPracticeLabs() async {
    final user = currentUser;

    final labRows = await _client
        .from('labs_public')
        .select(
          'id, module_id, slug, title, lab_type, instructions_markdown, config',
        );

    if (labRows.isEmpty) {
      return const <PracticeLabItem>[];
    }

    final moduleIds = labRows
        .map((row) => row['module_id']?.toString() ?? '')
        .where((id) => id.isNotEmpty)
        .toSet()
        .toList();

    final moduleRows = moduleIds.isEmpty
        ? <Map<String, dynamic>>[]
        : await _client
              .from('modules')
              .select('id, module_number, title, phase_title')
              .inFilter('id', moduleIds);

    final moduleById = <String, Map<String, dynamic>>{};
    for (final mod in moduleRows) {
      final id = mod['id']?.toString() ?? '';
      if (id.isNotEmpty) {
        moduleById[id] = mod;
      }
    }

    final attemptByLab = <String, LabAttemptItem>{};
    if (user != null) {
      final attemptRows = await _client
          .from('user_lab_attempts')
          .select('lab_id, passed, score, attempts_count, last_attempted_at')
          .eq('user_id', user.id);

      for (final row in attemptRows) {
        final attempt = LabAttemptItem.fromMap(row);
        attemptByLab[attempt.labId] = attempt;
      }
    }

    final items = labRows.map((row) {
      final id = row['id']?.toString() ?? '';
      final moduleId = row['module_id']?.toString() ?? '';
      final mod = moduleById[moduleId];
      final rawConfig = row['config'];
      final configMap = rawConfig is Map
          ? Map<String, dynamic>.from(rawConfig)
          : <String, dynamic>{};

      return PracticeLabItem(
        id: id,
        moduleId: moduleId,
        slug: row['slug']?.toString() ?? '',
        title: row['title']?.toString() ?? '',
        labType: row['lab_type']?.toString() ?? 'quiz',
        instructionsMarkdown: row['instructions_markdown']?.toString() ?? '',
        config: configMap,
        moduleNumber: mod?['module_number'] is num
            ? (mod!['module_number'] as num).toInt()
            : 0,
        moduleTitle: mod?['title']?.toString() ?? 'Networking Module',
        phaseTitle: mod?['phase_title']?.toString() ?? 'Networking Course',
        attempt: attemptByLab[id],
      );
    }).toList();

    items.sort((a, b) {
      final numCmp = a.moduleNumber.compareTo(b.moduleNumber);
      if (numCmp != 0) return numCmp;
      return a.title.compareTo(b.title);
    });

    return items;
  }

  Future<LabAttemptItem> saveLabAttempt({
    required String labId,
    required bool passed,
    required int score,
  }) async {
    final user = currentUser;
    if (user == null) {
      throw StateError('Please sign in to save your lab score.');
    }

    final clampedScore = score.clamp(0, 100);
    final nowIso = DateTime.now().toUtc().toIso8601String();

    final existing = await _client
        .from('user_lab_attempts')
        .select('id, passed, score, attempts_count')
        .eq('user_id', user.id)
        .eq('lab_id', labId)
        .maybeSingle();

    final bool finalPassed;
    final int finalScore;
    final int attemptsCount;

    if (existing != null) {
      final prevPassed = existing['passed'] == true;
      final prevScore = existing['score'] is num
          ? (existing['score'] as num).toInt()
          : 0;
      final prevCount = existing['attempts_count'] is num
          ? (existing['attempts_count'] as num).toInt()
          : 0;

      finalPassed = prevPassed || passed;
      finalScore = clampedScore > prevScore ? clampedScore : prevScore;
      attemptsCount = prevCount + 1;

      await _client
          .from('user_lab_attempts')
          .update({
            'passed': finalPassed,
            'score': finalScore,
            'attempts_count': attemptsCount,
            'last_attempted_at': nowIso,
          })
          .eq('id', existing['id'].toString());
    } else {
      finalPassed = passed;
      finalScore = clampedScore;
      attemptsCount = 1;

      await _client.from('user_lab_attempts').insert({
        'user_id': user.id,
        'lab_id': labId,
        'passed': finalPassed,
        'score': finalScore,
        'attempts_count': attemptsCount,
        'last_attempted_at': nowIso,
      });
    }

    await touchLastActive(user.id);

    return LabAttemptItem(
      labId: labId,
      passed: finalPassed,
      score: finalScore,
      attemptsCount: attemptsCount,
      lastAttemptedAt: DateTime.tryParse(nowIso),
    );
  }

  Future<bool> verifyChallengeFlag({
    required String labId,
    required String submittedFlag,
  }) async {
    final user = currentUser;
    if (user == null) {
      throw StateError('Please sign in to verify a challenge flag.');
    }

    final result = await _client.rpc(
      'verify_challenge_flag',
      params: {
        'p_lab_id': labId,
        'p_submitted_flag': submittedFlag.trim(),
      },
    );

    return result == true;
  }

  Future<AccountSummarySnapshot?> fetchAccountSummary() async {
    final user = currentUser;
    if (user == null) return null;

    final profile = await fetchProfile(user.id);
    if (profile == null) return null;

    final hub = await fetchCourseHub();
    final labs = await fetchPracticeLabs();
    final labsPassed = labs.where((lab) => lab.attempt?.passed == true).length;

    return AccountSummarySnapshot(
      profile: profile,
      lessonsCompleted: hub.completedCount,
      totalLessons: hub.totalLessons,
      labsPassed: labsPassed,
      totalLabs: labs.length,
    );
  }

  Future<AdminOverviewSnapshot> fetchAdminOverview() async {
    final rows = await _client
        .from('profiles')
        .select(
          'id, email, full_name, role, status, created_at, last_active_at, course_completed_at',
        )
        .order('created_at', ascending: false);

    final profiles = rows.map(UserProfile.fromMap).toList();
    final activeUsers = profiles.where((p) => p.status == 'active').length;
    final suspendedUsers = profiles.where((p) => p.isSuspended).length;
    final completedUsers = profiles
        .where((p) => p.courseCompletedAt != null)
        .length;

    return AdminOverviewSnapshot(
      totalUsers: profiles.length,
      activeUsers: activeUsers,
      suspendedUsers: suspendedUsers,
      completedUsers: completedUsers,
      recentUsers: profiles.take(20).toList(),
    );
  }
}
