import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';

class AdminOverviewScreen extends StatefulWidget {
  const AdminOverviewScreen({super.key});

  @override
  State<AdminOverviewScreen> createState() => _AdminOverviewScreenState();
}

class _AdminOverviewScreenState extends State<AdminOverviewScreen> {
  final _repository = OrionRepository();

  AdminOverviewSnapshot? _snapshot;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadOverview();
  }

  Future<void> _loadOverview() async {
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final data = await _repository.fetchAdminOverview();
      if (!mounted) return;
      setState(() {
        _snapshot = data;
        _loading = false;
      });
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = err.toString().replaceFirst('Exception: ', '');
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Admin Overview')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(strokeWidth: 2.5));
    }

    if (_error != null) {
      return ErrorStateView(
        title: 'Could not load overview',
        message: _error!,
        onRetry: _loadOverview,
      );
    }

    final snapshot = _snapshot;
    if (snapshot == null) {
      return ErrorStateView(
        title: 'No data available',
        message: 'Could not read profile records.',
        onRetry: _loadOverview,
      );
    }

    return RefreshIndicator(
      color: AppColors.cobalt,
      onRefresh: _loadOverview,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
        children: [
          const EditorialBanner(
            isInfo: true,
            message:
                'Read-only overview powered by Supabase row-level security. Use the web admin console to update account status.',
          ),
          const SizedBox(height: 16),
          GridView.count(
            crossAxisCount: 2,
            crossAxisSpacing: 10,
            mainAxisSpacing: 10,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            childAspectRatio: 1.5,
            children: [
              _AdminStatCard(
                label: 'Total Users',
                value: snapshot.totalUsers.toString(),
              ),
              _AdminStatCard(
                label: 'Course Completions',
                value: snapshot.completedUsers.toString(),
                accent: AppColors.verified,
              ),
              _AdminStatCard(
                label: 'Active Users',
                value: snapshot.activeUsers.toString(),
              ),
              _AdminStatCard(
                label: 'Suspended Users',
                value: snapshot.suspendedUsers.toString(),
                accent: snapshot.suspendedUsers > 0
                    ? AppColors.amber
                    : AppColors.slate,
              ),
            ],
          ),
          const SizedBox(height: 22),
          Text(
            'Recent Signups',
            style: AppTheme.serif(fontSize: 21, color: AppColors.slate),
          ),
          const SizedBox(height: 10),
          EditorialCard(
            padding: EdgeInsets.zero,
            child: snapshot.recentUsers.isEmpty
                ? Padding(
                    padding: const EdgeInsets.all(20),
                    child: Text(
                      'No users found yet.',
                      style: AppTheme.body(
                        fontSize: 13.5,
                        color: AppColors.muted,
                      ),
                    ),
                  )
                : Column(
                    children: [
                      for (var i = 0; i < snapshot.recentUsers.length; i++) ...[
                        _UserRow(profile: snapshot.recentUsers[i]),
                        if (i < snapshot.recentUsers.length - 1)
                          const Divider(),
                      ],
                    ],
                  ),
          ),
        ],
      ),
    );
  }
}

class _AdminStatCard extends StatelessWidget {
  const _AdminStatCard({
    required this.label,
    required this.value,
    this.accent = AppColors.slate,
  });

  final String label;
  final String value;
  final Color accent;

  @override
  Widget build(BuildContext context) {
    return EditorialCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            label.toUpperCase(),
            style: AppTheme.body(
              fontSize: 10.5,
              fontWeight: FontWeight.w700,
              color: AppColors.subtle,
              letterSpacing: 0.6,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            value,
            style: AppTheme.serif(fontSize: 26, color: accent),
          ),
        ],
      ),
    );
  }
}

class _UserRow extends StatelessWidget {
  const _UserRow({required this.profile});

  final UserProfile profile;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(14),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  profile.displayName,
                  style: AppTheme.body(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: AppColors.slate,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  profile.email,
                  style: AppTheme.body(fontSize: 12.5, color: AppColors.muted),
                ),
                const SizedBox(height: 4),
                Text(
                  'Joined ${formatShortDate(profile.createdAt)}',
                  style: AppTheme.body(fontSize: 11.5, color: AppColors.subtle),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              if (profile.isSuspended)
                StatusBadge.amber(label: 'Suspended')
              else
                StatusBadge.verified(label: 'Active'),
              if (profile.courseCompletedAt != null) ...[
                const SizedBox(height: 6),
                StatusBadge.cobalt(label: 'Completed'),
              ],
            ],
          ),
        ],
      ),
    );
  }
}
