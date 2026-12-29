import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';
import 'lesson_reader_screen.dart';

class CourseScreen extends StatefulWidget {
  const CourseScreen({
    super.key,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.revision,
    required this.onProgressChanged,
  });

  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final ValueNotifier<int> revision;
  final VoidCallback onProgressChanged;

  @override
  State<CourseScreen> createState() => _CourseScreenState();
}

class _CourseScreenState extends State<CourseScreen> {
  final _repository = OrionRepository();

  CourseHubSnapshot? _snapshot;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    widget.revision.addListener(_onRevision);
    _loadCourse();
  }

  @override
  void dispose() {
    widget.revision.removeListener(_onRevision);
    super.dispose();
  }

  void _onRevision() {
    _loadCourse(silent: true);
  }

  Future<void> _loadCourse({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _loading = true;
        _error = null;
      });
    }

    try {
      final data = await _repository.fetchCourseHub();
      if (!mounted) return;
      setState(() {
        _snapshot = data;
        _loading = false;
        _error = null;
      });
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = err.toString().replaceFirst('Exception: ', '');
      });
    }
  }

  Future<void> _openLesson(
    CourseHubSnapshot snapshot,
    CourseLessonItem lesson,
  ) async {
    await Navigator.of(context).push<void>(
      MaterialPageRoute<void>(
        builder: (_) => LessonReaderScreen(
          initialLesson: lesson,
          allLessons: snapshot.allLessons,
          initialCompletedIds: snapshot.completedLessonIds,
          isGuest: widget.isGuest,
          onRequestSignIn: widget.onRequestSignIn,
          onProgressChanged: widget.onProgressChanged,
        ),
      ),
    );
    await _loadCourse(silent: true);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(
        title: Row(
          children: [
            Image.asset(
              'assets/images/logo.png',
              height: 28,
              fit: BoxFit.contain,
              semanticLabel: 'OrionCampus',
            ),
            const SizedBox(width: 10),
            Text('OrionCampus', style: AppTheme.serif(fontSize: 20)),
          ],
        ),
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(strokeWidth: 2.5));
    }

    if (_error != null) {
      return ErrorStateView(
        title: 'Could not load course',
        message: _error!,
        onRetry: _loadCourse,
      );
    }

    final snapshot = _snapshot;
    if (snapshot == null) {
      return ErrorStateView(
        title: 'Course not available',
        message: 'Please try refreshing to load the Networking curriculum.',
        onRetry: _loadCourse,
      );
    }

    final nextLesson = snapshot.nextLesson;
    final progressPercent = (snapshot.progressFraction * 100).round();
    final totalHours = (snapshot.totalMinutes / 60).toStringAsFixed(1);
    final initialOpenPhase = nextLesson?.phaseTitle;

    return RefreshIndicator(
      color: AppColors.cobalt,
      onRefresh: _loadCourse,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
        children: [
          _buildSectorStrip(),
          const SizedBox(height: 16),
          _buildHeroProgressCard(
            snapshot: snapshot,
            nextLesson: nextLesson,
            progressPercent: progressPercent,
            totalHours: totalHours,
          ),
          const SizedBox(height: 24),
          Text(
            'Course Curriculum',
            style: AppTheme.serif(fontSize: 22, color: AppColors.slate),
          ),
          const SizedBox(height: 4),
          Text(
            '${snapshot.phases.length} phases and ${snapshot.totalLessons} modules from foundations to real-world troubleshooting.',
            style: AppTheme.body(fontSize: 13, color: AppColors.muted),
          ),
          const SizedBox(height: 12),
          ...snapshot.phases.map(
            (phase) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: _PhaseCard(
                phase: phase,
                completedIds: snapshot.completedLessonIds,
                initiallyExpanded: phase.phaseTitle == initialOpenPhase,
                onSelectLesson: (lesson) => _openLesson(snapshot, lesson),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectorStrip() {
    return EditorialCard(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          StatusBadge.verified(label: 'Networking', icon: Icons.hub_outlined),
          StatusBadge.amber(
            label: 'Cybersecurity — Coming Soon',
            icon: Icons.shield_outlined,
          ),
        ],
      ),
    );
  }

  Widget _buildHeroProgressCard({
    required CourseHubSnapshot snapshot,
    required CourseLessonItem? nextLesson,
    required int progressPercent,
    required String totalHours,
  }) {
    final completed = snapshot.isCourseCompleted;
    final buttonLabel = completed
        ? 'Review Module 1'
        : snapshot.completedCount > 0
        ? 'Continue Learning'
        : 'Start Module 1';

    return EditorialCard(
      borderColor: AppColors.borderStrong,
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            spacing: 8,
            runSpacing: 8,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              Text(
                'FLAGSHIP COURSE',
                style: AppTheme.body(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: AppColors.cobalt,
                  letterSpacing: 1.0,
                ),
              ),
              if (completed)
                StatusBadge.verified(
                  label: 'Completed',
                  icon: Icons.check_circle_outline,
                ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            snapshot.course.title,
            style: AppTheme.serif(
              fontSize: 25,
              height: 1.2,
              color: AppColors.slate,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            snapshot.course.description,
            style: AppTheme.body(
              fontSize: 13.5,
              height: 1.55,
              color: AppColors.muted,
            ),
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 14,
            runSpacing: 6,
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(
                    Icons.layers_outlined,
                    size: 15,
                    color: AppColors.cobalt,
                  ),
                  const SizedBox(width: 5),
                  Text(
                    '${snapshot.phases.length} phases, ${snapshot.totalLessons} lessons',
                    style: AppTheme.body(
                      fontSize: 12.5,
                      color: AppColors.secondary,
                    ),
                  ),
                ],
              ),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(
                    Icons.schedule_outlined,
                    size: 15,
                    color: AppColors.cobalt,
                  ),
                  const SizedBox(width: 5),
                  Text(
                    'About $totalHours hours',
                    style: AppTheme.body(
                      fontSize: 12.5,
                      color: AppColors.secondary,
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 18),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: AppColors.canvas,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '${snapshot.completedCount} / ${snapshot.totalLessons} lessons completed',
                      style: AppTheme.body(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        color: AppColors.slate,
                      ),
                    ),
                    Text(
                      '$progressPercent%',
                      style: AppTheme.mono(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: completed
                            ? AppColors.verified
                            : AppColors.cobalt,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                ClipRRect(
                  borderRadius: BorderRadius.circular(999),
                  child: LinearProgressIndicator(
                    value: snapshot.progressFraction,
                    minHeight: 8,
                    backgroundColor: AppColors.border,
                    valueColor: AlwaysStoppedAnimation<Color>(
                      completed ? AppColors.verified : AppColors.cobalt,
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                FilledButton.icon(
                  onPressed: nextLesson == null
                      ? null
                      : () => _openLesson(snapshot, nextLesson),
                  icon: const Icon(Icons.arrow_forward, size: 17),
                  label: Text(buttonLabel),
                ),
                if (widget.isGuest) ...[
                  const SizedBox(height: 10),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        'Reading is open to all. ',
                        style: AppTheme.body(
                          fontSize: 12,
                          color: AppColors.subtle,
                        ),
                      ),
                      GestureDetector(
                        onTap: widget.onRequestSignIn,
                        child: Text(
                          'Sign in to save progress',
                          style: AppTheme.body(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: AppColors.cobalt,
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _PhaseCard extends StatelessWidget {
  const _PhaseCard({
    required this.phase,
    required this.completedIds,
    required this.initiallyExpanded,
    required this.onSelectLesson,
  });

  final CoursePhaseGroup phase;
  final Set<String> completedIds;
  final bool initiallyExpanded;
  final ValueChanged<CourseLessonItem> onSelectLesson;

  @override
  Widget build(BuildContext context) {
    final totalLessons = phase.modules.fold<int>(
      0,
      (sum, mod) => sum + mod.lessons.length,
    );
    final doneLessons = phase.modules.fold<int>(
      0,
      (sum, mod) =>
          sum + mod.lessons.where((l) => completedIds.contains(l.id)).length,
    );

    return EditorialCard(
      padding: EdgeInsets.zero,
      child: Theme(
        data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
        child: ExpansionTile(
          initiallyExpanded: initiallyExpanded,
          tilePadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
          childrenPadding: EdgeInsets.zero,
          iconColor: AppColors.cobalt,
          collapsedIconColor: AppColors.muted,
          title: Text(
            phase.phaseTitle,
            style: AppTheme.serif(fontSize: 18, color: AppColors.slate),
          ),
          subtitle: Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(
              '${phase.modules.length} modules  |  $doneLessons / $totalLessons completed  |  ${phase.totalMinutes} min',
              style: AppTheme.body(fontSize: 12, color: AppColors.muted),
            ),
          ),
          children: [
            const Divider(),
            ...phase.modules.map((mod) {
              final lesson = mod.lessons.isNotEmpty ? mod.lessons.first : null;
              final isDone =
                  mod.lessons.isNotEmpty &&
                  mod.lessons.every((l) => completedIds.contains(l.id));

              return Column(
                children: [
                  InkWell(
                    onTap: lesson == null ? null : () => onSelectLesson(lesson),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 14,
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Padding(
                            padding: const EdgeInsets.only(top: 2),
                            child: Icon(
                              isDone
                                  ? Icons.check_circle
                                  : Icons.radio_button_unchecked,
                              size: 20,
                              color: isDone
                                  ? AppColors.verified
                                  : AppColors.placeholder,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Wrap(
                                  spacing: 8,
                                  runSpacing: 4,
                                  crossAxisAlignment: WrapCrossAlignment.center,
                                  children: [
                                    Text(
                                      'MODULE ${mod.moduleNumber.toString().padLeft(2, '0')}',
                                      style: AppTheme.mono(
                                        fontSize: 11,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.cobalt,
                                      ),
                                    ),
                                    Text(
                                      '${mod.estimatedMinutes} min',
                                      style: AppTheme.body(
                                        fontSize: 11.5,
                                        color: AppColors.subtle,
                                      ),
                                    ),
                                    if (mod.labs.isNotEmpty)
                                      StatusBadge.cobalt(
                                        label: 'Has Lab',
                                        icon: Icons.science_outlined,
                                      ),
                                  ],
                                ),
                                const SizedBox(height: 5),
                                Text(
                                  mod.title,
                                  style: AppTheme.body(
                                    fontSize: 14.5,
                                    fontWeight: FontWeight.w600,
                                    color: AppColors.slate,
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  mod.summary,
                                  style: AppTheme.body(
                                    fontSize: 12.5,
                                    height: 1.45,
                                    color: AppColors.muted,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          const Padding(
                            padding: EdgeInsets.only(top: 10),
                            child: Icon(
                              Icons.chevron_right,
                              size: 20,
                              color: AppColors.subtle,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (mod != phase.modules.last) const Divider(),
                ],
              );
            }),
          ],
        ),
      ),
    );
  }
}
