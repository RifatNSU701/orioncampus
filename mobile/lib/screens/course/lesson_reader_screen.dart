import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';

class LessonReaderScreen extends StatefulWidget {
  const LessonReaderScreen({
    super.key,
    required this.initialLesson,
    required this.allLessons,
    required this.initialCompletedIds,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.onProgressChanged,
  });

  final CourseLessonItem initialLesson;
  final List<CourseLessonItem> allLessons;
  final Set<String> initialCompletedIds;
  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final VoidCallback onProgressChanged;

  @override
  State<LessonReaderScreen> createState() => _LessonReaderScreenState();
}

class _LessonReaderScreenState extends State<LessonReaderScreen> {
  final _repository = OrionRepository();
  final _scrollController = ScrollController();

  late CourseLessonItem _lesson;
  late Set<String> _completedIds;
  bool _loading = true;
  bool _saving = false;
  String? _error;
  String? _statusNote;

  @override
  void initState() {
    super.initState();
    _lesson = widget.initialLesson;
    _completedIds = Set<String>.from(widget.initialCompletedIds);
    _loadLesson(_lesson);
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  int get _currentIndex =>
      widget.allLessons.indexWhere((item) => item.id == _lesson.id);

  CourseLessonItem? get _previousLesson {
    final idx = _currentIndex;
    return idx > 0 ? widget.allLessons[idx - 1] : null;
  }

  CourseLessonItem? get _nextLesson {
    final idx = _currentIndex;
    return idx >= 0 && idx < widget.allLessons.length - 1
        ? widget.allLessons[idx + 1]
        : null;
  }

  Future<void> _loadLesson(CourseLessonItem summary) async {
    setState(() {
      _lesson = summary;
      _loading = true;
      _error = null;
      _statusNote = null;
    });

    try {
      final detail = await _repository.fetchLessonDetail(summary);
      if (!mounted) return;
      setState(() {
        _lesson = detail;
        _loading = false;
      });
      if (_scrollController.hasClients) {
        _scrollController.jumpTo(0);
      }
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = err.toString().replaceFirst('Exception: ', '');
      });
    }
  }

  Future<void> _toggleComplete() async {
    if (widget.isGuest || !_repository.isSignedIn) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: const Text('Sign in to save completed lessons.'),
          action: SnackBarAction(
            label: 'Sign In',
            textColor: AppColors.cobaltBorder,
            onPressed: () {
              Navigator.of(context).popUntil((route) => route.isFirst);
              widget.onRequestSignIn();
            },
          ),
        ),
      );
      return;
    }

    final currentlyDone = _completedIds.contains(_lesson.id);
    final nextDone = !currentlyDone;

    setState(() {
      _saving = true;
      _statusNote = null;
    });

    try {
      final allIds = widget.allLessons.map((l) => l.id).toList();
      final courseCompleted = await _repository.setLessonCompleted(
        lessonId: _lesson.id,
        completed: nextDone,
        allCourseLessonIds: allIds.isNotEmpty ? allIds : [_lesson.id],
      );

      if (!mounted) return;
      setState(() {
        if (nextDone) {
          _completedIds.add(_lesson.id);
        } else {
          _completedIds.remove(_lesson.id);
        }
        _statusNote = courseCompleted && nextDone
            ? 'All lessons completed. Course completion recorded on your profile.'
            : nextDone
            ? 'Lesson marked complete.'
            : 'Lesson marked as not completed.';
      });
      widget.onProgressChanged();
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _statusNote = null;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            err.toString().replaceFirst('Exception: ', ''),
          ),
        ),
      );
    } finally {
      if (mounted) {
        setState(() {
          _saving = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDone = _completedIds.contains(_lesson.id);
    final prev = _previousLesson;
    final next = _nextLesson;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(
        title: Text(
          _lesson.moduleNumber > 0
              ? 'Module ${_lesson.moduleNumber}'
              : 'Lesson',
        ),
        actions: [
          if (isDone)
            Padding(
              padding: const EdgeInsets.only(right: 14),
              child: Center(
                child: StatusBadge.verified(
                  label: 'Done',
                  icon: Icons.check_circle_outline,
                ),
              ),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator(strokeWidth: 2.5))
          : _error != null
          ? ErrorStateView(
              title: 'Could not load lesson',
              message: _error!,
              onRetry: () => _loadLesson(_lesson),
            )
          : ListView(
              controller: _scrollController,
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
              children: [
                EditorialCard(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (_lesson.phaseTitle.isNotEmpty)
                        Text(
                          _lesson.phaseTitle.toUpperCase(),
                          style: AppTheme.body(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: AppColors.cobalt,
                            letterSpacing: 0.9,
                          ),
                        ),
                      const SizedBox(height: 8),
                      Text(
                        _lesson.title,
                        style: AppTheme.serif(
                          fontSize: 26,
                          height: 1.2,
                          color: AppColors.slate,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 12,
                        runSpacing: 6,
                        children: [
                          if (_lesson.moduleNumber > 0)
                            StatusBadge.cobalt(
                              label: 'Module ${_lesson.moduleNumber}',
                              useMono: true,
                            ),
                          StatusBadge.neutral(
                            label: '${_lesson.estimatedMinutes} min read',
                            icon: Icons.schedule_outlined,
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                      const Divider(),
                      const SizedBox(height: 18),
                      EditorialMarkdown(data: _lesson.contentMarkdown),
                    ],
                  ),
                ),
                if (_lesson.keyTakeaways.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  EditorialCard(
                    backgroundColor: AppColors.cobaltTint,
                    borderColor: AppColors.cobaltBorder,
                    padding: const EdgeInsets.all(18),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(
                              Icons.bookmark_outline,
                              size: 18,
                              color: AppColors.cobalt,
                            ),
                            const SizedBox(width: 8),
                            Text(
                              'Key Takeaways',
                              style: AppTheme.serif(
                                fontSize: 19,
                                color: AppColors.slate,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        ..._lesson.keyTakeaways.map(
                          (point) => Padding(
                            padding: const EdgeInsets.only(bottom: 8),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Padding(
                                  padding: EdgeInsets.only(top: 6),
                                  child: Icon(
                                    Icons.circle,
                                    size: 6,
                                    color: AppColors.cobalt,
                                  ),
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Text(
                                    point,
                                    style: AppTheme.body(
                                      fontSize: 13.5,
                                      height: 1.5,
                                      color: AppColors.body,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: 16),
                EditorialCard(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (_statusNote != null) ...[
                        EditorialBanner(isSuccess: true, message: _statusNote!),
                        const SizedBox(height: 12),
                      ],
                      if (isDone)
                        OutlinedButton.icon(
                          onPressed: _saving ? null : _toggleComplete,
                          style: OutlinedButton.styleFrom(
                            backgroundColor: AppColors.verifiedTint,
                            foregroundColor: AppColors.verifiedText,
                            side: const BorderSide(
                              color: AppColors.verifiedBorder,
                            ),
                          ),
                          icon: _saving
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                )
                              : const Icon(
                                  Icons.check_circle,
                                  color: AppColors.verified,
                                  size: 18,
                                ),
                          label: const Text('Completed — Tap to Undo'),
                        )
                      else
                        FilledButton.icon(
                          onPressed: _saving ? null : _toggleComplete,
                          icon: _saving
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Icon(
                                  Icons.check_circle_outline,
                                  size: 18,
                                ),
                          label: const Text('Mark Lesson Complete'),
                        ),
                      if (prev != null || next != null) ...[
                        const SizedBox(height: 14),
                        Row(
                          children: [
                            Expanded(
                              child: OutlinedButton.icon(
                                onPressed: prev == null
                                    ? null
                                    : () => _loadLesson(prev),
                                icon: const Icon(Icons.arrow_back, size: 16),
                                label: const Text('Previous'),
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: FilledButton.icon(
                                onPressed: next == null
                                    ? null
                                    : () => _loadLesson(next),
                                icon: const Icon(Icons.arrow_forward, size: 16),
                                label: const Text('Next'),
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
