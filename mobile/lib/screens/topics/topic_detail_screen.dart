import 'dart:async';

import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';
import '../course/lesson_reader_screen.dart';

class TopicDetailScreen extends StatefulWidget {
  const TopicDetailScreen({
    super.key,
    required this.topic,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.onRecordedRead,
    required this.onProgressChanged,
  });

  final TopicItem topic;
  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final VoidCallback onRecordedRead;
  final VoidCallback onProgressChanged;

  @override
  State<TopicDetailScreen> createState() => _TopicDetailScreenState();
}

class _TopicDetailScreenState extends State<TopicDetailScreen> {
  final _repository = OrionRepository();

  CourseLessonItem? _relatedLesson;
  bool _openingLesson = false;
  late int _readCount;

  @override
  void initState() {
    super.initState();
    _readCount = widget.topic.readCount;
    unawaited(_recordRead());
    if (widget.topic.relatedLessonId != null &&
        widget.topic.relatedLessonId!.isNotEmpty) {
      unawaited(_loadRelatedLesson(widget.topic.relatedLessonId!));
    }
  }

  Future<void> _recordRead() async {
    try {
      await _repository.recordTopicRead(widget.topic.id);
      if (!mounted) return;
      setState(() {
        _readCount += 1;
      });
      widget.onRecordedRead();
    } catch (_) {
      // Do not interrupt reading if tracking fails transiently.
    }
  }

  Future<void> _loadRelatedLesson(String lessonId) async {
    try {
      final lesson = await _repository.fetchLessonById(lessonId);
      if (!mounted || lesson == null) return;
      setState(() {
        _relatedLesson = lesson;
      });
    } catch (_) {
      // Optional link; omit gracefully on lookup error.
    }
  }

  Future<void> _openRelatedLesson() async {
    final related = _relatedLesson;
    if (related == null) return;

    setState(() {
      _openingLesson = true;
    });

    try {
      final hub = await _repository.fetchCourseHub();
      if (!mounted) return;
      final matched = hub.allLessons.firstWhere(
        (item) => item.id == related.id,
        orElse: () => related,
      );
      await Navigator.of(context).push<void>(
        MaterialPageRoute<void>(
          builder: (_) => LessonReaderScreen(
            initialLesson: matched,
            allLessons: hub.allLessons,
            initialCompletedIds: hub.completedLessonIds,
            isGuest: widget.isGuest,
            onRequestSignIn: widget.onRequestSignIn,
            onProgressChanged: widget.onProgressChanged,
          ),
        ),
      );
    } catch (err) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(err.toString().replaceFirst('Exception: ', '')),
        ),
      );
    } finally {
      if (mounted) {
        setState(() {
          _openingLesson = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final topic = widget.topic;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Topic Guide')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
        children: [
          EditorialCard(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  topic.title,
                  style: AppTheme.serif(
                    fontSize: 26,
                    height: 1.2,
                    color: AppColors.slate,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  topic.summary,
                  style: AppTheme.body(
                    fontSize: 14,
                    height: 1.55,
                    color: AppColors.muted,
                  ),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    StatusBadge.neutral(
                      label: '$_readCount reads',
                      icon: Icons.visibility_outlined,
                      useMono: true,
                    ),
                    ...topic.tags.map(
                      (tag) => StatusBadge.cobalt(label: tag, useMono: true),
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                const Divider(),
                const SizedBox(height: 18),
                EditorialMarkdown(data: topic.contentMarkdown),
              ],
            ),
          ),
          if (_relatedLesson != null) ...[
            const SizedBox(height: 16),
            EditorialCard(
              backgroundColor: AppColors.cobaltTint,
              borderColor: AppColors.cobaltBorder,
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    'RELATED COURSE LESSON',
                    style: AppTheme.body(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: AppColors.cobalt,
                      letterSpacing: 0.9,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    _relatedLesson!.moduleNumber > 0
                        ? 'Module ${_relatedLesson!.moduleNumber}: ${_relatedLesson!.title}'
                        : _relatedLesson!.title,
                    style: AppTheme.serif(
                      fontSize: 19,
                      color: AppColors.slate,
                    ),
                  ),
                  const SizedBox(height: 14),
                  FilledButton.icon(
                    onPressed: _openingLesson ? null : _openRelatedLesson,
                    icon: _openingLesson
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : const Icon(Icons.menu_book_outlined, size: 17),
                    label: const Text('Open Related Lesson'),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}
