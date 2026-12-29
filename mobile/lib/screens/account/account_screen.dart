import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';
import 'admin_overview_screen.dart';

class AccountScreen extends StatefulWidget {
  const AccountScreen({
    super.key,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.courseRevision,
    required this.practiceRevision,
  });

  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final ValueNotifier<int> courseRevision;
  final ValueNotifier<int> practiceRevision;

  @override
  State<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends State<AccountScreen> {
  final _repository = OrionRepository();

  AccountSummarySnapshot? _summary;
  bool _loading = true;
  bool _signingOut = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    widget.courseRevision.addListener(_onRevision);
    widget.practiceRevision.addListener(_onRevision);
    if (!widget.isGuest) {
      _loadAccount();
    } else {
      _loading = false;
    }
  }

  @override
  void didUpdateWidget(covariant AccountScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.isGuest != widget.isGuest && !widget.isGuest) {
      _loadAccount();
    }
  }

  @override
  void dispose() {
    widget.courseRevision.removeListener(_onRevision);
    widget.practiceRevision.removeListener(_onRevision);
    super.dispose();
  }

  void _onRevision() {
    if (!widget.isGuest) {
      _loadAccount(silent: true);
    }
  }

  Future<void> _loadAccount({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _loading = true;
        _error = null;
      });
    }

    try {
      final summary = await _repository.fetchAccountSummary();
      if (!mounted) return;
      setState(() {
        _summary = summary;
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

  Future<void> _signOut() async {
    setState(() {
      _signingOut = true;
    });

    try {
      await Supabase.instance.client.auth.signOut();
    } catch (err) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(err.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) {
        setState(() {
          _signingOut = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Account')),
      body: widget.isGuest ? _buildGuestView() : _buildSignedInView(),
    );
  }

  Widget _buildGuestView() {
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 24, 16, 28),
      children: [
        EditorialCard(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Center(
                child: Image.asset(
                  'assets/images/logo.png',
                  height: 46,
                  fit: BoxFit.contain,
                  semanticLabel: 'OrionCampus',
                ),
              ),
              const SizedBox(height: 18),
              Text(
                'Browsing as a guest',
                textAlign: TextAlign.center,
                style: AppTheme.serif(fontSize: 24, color: AppColors.slate),
              ),
              const SizedBox(height: 8),
              Text(
                'Sign in or create a free account to save completed lessons, lab scores, and recently read topics across Android and the web.',
                textAlign: TextAlign.center,
                style: AppTheme.body(
                  fontSize: 13.5,
                  height: 1.55,
                  color: AppColors.muted,
                ),
              ),
              const SizedBox(height: 22),
              FilledButton(
                onPressed: widget.onRequestSignIn,
                child: const Text('Sign In or Create Account'),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSignedInView() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(strokeWidth: 2.5));
    }

    if (_error != null) {
      return ErrorStateView(
        title: 'Could not load account',
        message: _error!,
        onRetry: _loadAccount,
      );
    }

    final summary = _summary;
    if (summary == null) {
      return ErrorStateView(
        title: 'Profile not found',
        message: 'Try signing in again to load your OrionCampus profile.',
        onRetry: _loadAccount,
      );
    }

    final profile = summary.profile;
    final courseDone = summary.isCourseCompleted;
    final progressValue = summary.totalLessons > 0
        ? summary.lessonsCompleted / summary.totalLessons
        : 0.0;

    return RefreshIndicator(
      color: AppColors.cobalt,
      onRefresh: _loadAccount,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
        children: [
          EditorialCard(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 52,
                      height: 52,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: AppColors.cobaltTint,
                        shape: BoxShape.circle,
                        border: Border.all(color: AppColors.cobaltBorder),
                      ),
                      child: Text(
                        profile.displayName.isNotEmpty
                            ? profile.displayName.characters.first.toUpperCase()
                            : 'O',
                        style: AppTheme.serif(
                          fontSize: 22,
                          color: AppColors.cobalt,
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            profile.displayName,
                            style: AppTheme.serif(
                              fontSize: 21,
                              color: AppColors.slate,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            profile.email,
                            style: AppTheme.body(
                              fontSize: 13,
                              color: AppColors.muted,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                const Divider(),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    StatusBadge.neutral(
                      label: 'Joined ${formatShortDate(profile.createdAt)}',
                      icon: Icons.calendar_today_outlined,
                    ),
                    if (courseDone)
                      StatusBadge.verified(
                        label: 'Course Complete',
                        icon: Icons.verified_outlined,
                      ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          EditorialCard(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Progress Summary',
                  style: AppTheme.serif(fontSize: 20, color: AppColors.slate),
                ),
                const SizedBox(height: 14),
                Row(
                  children: [
                    Expanded(
                      child: _SummaryStatTile(
                        label: 'Lessons Completed',
                        value:
                            '${summary.lessonsCompleted} / ${summary.totalLessons}',
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: _SummaryStatTile(
                        label: 'Labs Passed',
                        value: '${summary.labsPassed} / ${summary.totalLabs}',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                ClipRRect(
                  borderRadius: BorderRadius.circular(999),
                  child: LinearProgressIndicator(
                    value: progressValue,
                    minHeight: 8,
                    backgroundColor: AppColors.border,
                    valueColor: AlwaysStoppedAnimation<Color>(
                      courseDone ? AppColors.verified : AppColors.cobalt,
                    ),
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  courseDone
                      ? 'Completed on ${formatShortDate(profile.courseCompletedAt)}'
                      : '${(progressValue * 100).round()}% of the Networking course completed.',
                  style: AppTheme.body(fontSize: 12.5, color: AppColors.muted),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: _signingOut ? null : _signOut,
            icon: _signingOut
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : const Icon(Icons.logout, size: 18),
            label: const Text('Sign Out'),
          ),
          if (profile.isAdmin) ...[
            const SizedBox(height: 28),
            Center(
              child: TextButton.icon(
                onPressed: () {
                  Navigator.of(context).push<void>(
                    MaterialPageRoute<void>(
                      builder: (_) => const AdminOverviewScreen(),
                    ),
                  );
                },
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.muted,
                ),
                icon: const Icon(Icons.admin_panel_settings_outlined, size: 17),
                label: Text(
                  'Admin Overview',
                  style: AppTheme.body(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w500,
                    color: AppColors.muted,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _SummaryStatTile extends StatelessWidget {
  const _SummaryStatTile({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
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
              letterSpacing: 0.6,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            value,
            style: AppTheme.mono(
              fontSize: 17,
              fontWeight: FontWeight.w600,
              color: AppColors.slate,
            ),
          ),
        ],
      ),
    );
  }
}
