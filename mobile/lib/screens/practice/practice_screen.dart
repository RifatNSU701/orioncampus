import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';
import 'lab_detail_screen.dart';
import 'subnet_workbench_screen.dart';

enum _LabFilter { all, simulators, cliAndFlag, quizzes }

class PracticeScreen extends StatefulWidget {
  const PracticeScreen({
    super.key,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.revision,
    required this.onLabUpdated,
  });

  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final ValueNotifier<int> revision;
  final VoidCallback onLabUpdated;

  @override
  State<PracticeScreen> createState() => _PracticeScreenState();
}

class _PracticeScreenState extends State<PracticeScreen> {
  final _repository = OrionRepository();

  List<PracticeLabItem> _labs = const <PracticeLabItem>[];
  _LabFilter _filter = _LabFilter.all;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    widget.revision.addListener(_onRevision);
    _loadLabs();
  }

  @override
  void dispose() {
    widget.revision.removeListener(_onRevision);
    super.dispose();
  }

  void _onRevision() {
    _loadLabs(silent: true);
  }

  Future<void> _loadLabs({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _loading = true;
        _error = null;
      });
    }

    try {
      final labs = await _repository.fetchPracticeLabs();
      if (!mounted) return;
      setState(() {
        _labs = labs;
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

  bool _matchesFilter(PracticeLabItem lab, _LabFilter filter) {
    switch (filter) {
      case _LabFilter.all:
        return true;
      case _LabFilter.simulators:
        return lab.labType == 'subnetting' || lab.labType == 'packet_flow';
      case _LabFilter.cliAndFlag:
        return lab.labType == 'cli_terminal' || lab.labType == 'ctf';
      case _LabFilter.quizzes:
        return lab.labType == 'quiz';
    }
  }

  IconData _iconForLab(String labType) {
    switch (labType) {
      case 'subnetting':
        return Icons.grid_on_outlined;
      case 'packet_flow':
        return Icons.layers_outlined;
      case 'cli_terminal':
        return Icons.terminal_outlined;
      case 'ctf':
        return Icons.flag_outlined;
      case 'quiz':
        return Icons.fact_check_outlined;
      default:
        return Icons.science_outlined;
    }
  }

  Future<void> _openLab(PracticeLabItem lab) async {
    if (lab.labType == 'subnetting') {
      await Navigator.of(context).push<void>(
        MaterialPageRoute<void>(
          builder: (_) => SubnetWorkbenchScreen(
            lab: lab,
            isGuest: widget.isGuest,
            onRequestSignIn: widget.onRequestSignIn,
            onAttemptSaved: widget.onLabUpdated,
          ),
        ),
      );
    } else {
      await Navigator.of(context).push<void>(
        MaterialPageRoute<void>(
          builder: (_) => LabDetailScreen(
            lab: lab,
            isGuest: widget.isGuest,
            onRequestSignIn: widget.onRequestSignIn,
            onAttemptSaved: widget.onLabUpdated,
          ),
        ),
      );
    }
    await _loadLabs(silent: true);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Practice Labs')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(strokeWidth: 2.5));
    }

    if (_error != null) {
      return ErrorStateView(
        title: 'Could not load practice labs',
        message: _error!,
        onRetry: _loadLabs,
      );
    }

    final passedCount = _labs.where((l) => l.attempt?.passed == true).length;
    final attempted = _labs.where((l) => l.attempt != null).toList();
    final avgScore = attempted.isEmpty
        ? 0
        : (attempted.fold<int>(0, (s, l) => s + (l.attempt?.score ?? 0)) /
                  attempted.length)
              .round();

    final visibleLabs = _labs
        .where((lab) => _matchesFilter(lab, _filter))
        .toList();

    return RefreshIndicator(
      color: AppColors.cobalt,
      onRefresh: _loadLabs,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
        children: [
          _buildSummaryCard(
            total: _labs.length,
            passed: passedCount,
            averageScore: avgScore,
          ),
          const SizedBox(height: 16),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildFilterChip(_LabFilter.all, 'All'),
                const SizedBox(width: 8),
                _buildFilterChip(_LabFilter.simulators, 'Simulators'),
                const SizedBox(width: 8),
                _buildFilterChip(_LabFilter.cliAndFlag, 'CLI & Flag'),
                const SizedBox(width: 8),
                _buildFilterChip(_LabFilter.quizzes, 'Quizzes'),
              ],
            ),
          ),
          const SizedBox(height: 16),
          if (visibleLabs.isEmpty)
            EditorialCard(
              padding: const EdgeInsets.all(24),
              child: Text(
                'No practice labs match this filter yet.',
                textAlign: TextAlign.center,
                style: AppTheme.body(fontSize: 13.5, color: AppColors.muted),
              ),
            )
          else
            ...visibleLabs.map(
              (lab) => Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _buildLabCard(lab),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildSummaryCard({
    required int total,
    required int passed,
    required int averageScore,
  }) {
    return EditorialCard(
      borderColor: AppColors.borderStrong,
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'HANDS-ON WORKBENCHES',
            style: AppTheme.body(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: AppColors.cobalt,
              letterSpacing: 0.9,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            'Test what you learned',
            style: AppTheme.serif(fontSize: 23, color: AppColors.slate),
          ),
          const SizedBox(height: 6),
          Text(
            'Explore IPv4 subnets, solve plain-English troubleshooting quizzes, and verify challenge flags on the server.',
            style: AppTheme.body(
              fontSize: 13,
              height: 1.5,
              color: AppColors.muted,
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: _MetricTile(label: 'Labs Passed', value: '$passed / $total'),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _MetricTile(
                  label: 'Average Score',
                  value: widget.isGuest ? '--' : '$averageScore%',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip(_LabFilter value, String label) {
    final selected = _filter == value;
    final count = _labs.where((lab) => _matchesFilter(lab, value)).length;

    return ChoiceChip(
      label: Text(
        '$label ($count)',
        style: AppTheme.body(
          fontSize: 12.5,
          fontWeight: FontWeight.w600,
          color: selected ? Colors.white : AppColors.secondary,
        ),
      ),
      selected: selected,
      onSelected: (_) {
        setState(() {
          _filter = value;
        });
      },
      selectedColor: AppColors.cobalt,
      backgroundColor: AppColors.surface,
      showCheckmark: false,
      side: BorderSide(
        color: selected ? AppColors.cobalt : AppColors.borderStrong,
      ),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
    );
  }

  Widget _buildLabCard(PracticeLabItem lab) {
    final attempt = lab.attempt;
    final passed = attempt?.passed == true;
    final attemptedNotPassed = attempt != null && !passed;

    return EditorialCard(
      onTap: () => _openLab(lab),
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: AppColors.cobaltTint,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppColors.cobaltBorder),
                ),
                child: Icon(
                  _iconForLab(lab.labType),
                  color: AppColors.cobalt,
                  size: 20,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    StatusBadge.neutral(label: lab.typeLabel),
                    if (lab.moduleNumber > 0)
                      StatusBadge.cobalt(
                        label: 'Module ${lab.moduleNumber}',
                        useMono: true,
                      ),
                  ],
                ),
              ),
              if (!widget.isGuest)
                if (passed)
                  StatusBadge.verified(
                    label: 'Passed',
                    icon: Icons.check_circle_outline,
                  )
                else if (attemptedNotPassed)
                  StatusBadge.amber(label: '${attempt.score}%'),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            lab.title,
            style: AppTheme.serif(fontSize: 19, color: AppColors.slate),
          ),
          const SizedBox(height: 6),
          Text(
            lab.instructionsMarkdown,
            style: AppTheme.body(
              fontSize: 13,
              height: 1.5,
              color: AppColors.muted,
            ),
          ),
          const SizedBox(height: 14),
          const Divider(),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: Text(
                  attempt != null && !widget.isGuest
                      ? '${lab.moduleTitle}  |  Best ${attempt.score}%'
                      : lab.moduleTitle,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: AppTheme.body(fontSize: 12, color: AppColors.subtle),
                ),
              ),
              const SizedBox(width: 8),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    passed ? 'Review' : 'Open Lab',
                    style: AppTheme.body(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: AppColors.cobalt,
                    ),
                  ),
                  const SizedBox(width: 4),
                  const Icon(
                    Icons.arrow_forward,
                    size: 16,
                    color: AppColors.cobalt,
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MetricTile extends StatelessWidget {
  const _MetricTile({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.canvas,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label.toUpperCase(),
            style: AppTheme.body(
              fontSize: 10,
              fontWeight: FontWeight.w700,
              color: AppColors.subtle,
              letterSpacing: 0.7,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: AppTheme.mono(
              fontSize: 16,
              fontWeight: FontWeight.w600,
              color: AppColors.slate,
            ),
          ),
        ],
      ),
    );
  }
}
