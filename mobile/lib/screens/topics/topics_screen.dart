import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';
import 'topic_detail_screen.dart';

class TopicsScreen extends StatefulWidget {
  const TopicsScreen({
    super.key,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.revision,
    required this.onTopicRead,
    required this.onProgressChanged,
  });

  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final ValueNotifier<int> revision;
  final VoidCallback onTopicRead;
  final VoidCallback onProgressChanged;

  @override
  State<TopicsScreen> createState() => _TopicsScreenState();
}

class _TopicsScreenState extends State<TopicsScreen> {
  final _repository = OrionRepository();
  final _searchController = TextEditingController();

  List<TopicItem> _allTopics = const <TopicItem>[];
  List<RecentTopicRead> _recentReads = const <RecentTopicRead>[];
  List<String> _availableTags = const <String>[];
  String _selectedTag = '';
  String _query = '';
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    widget.revision.addListener(_onRevision);
    _loadTopics();
  }

  @override
  void dispose() {
    widget.revision.removeListener(_onRevision);
    _searchController.dispose();
    super.dispose();
  }

  void _onRevision() {
    _loadTopics(silent: true);
  }

  Future<void> _loadTopics({bool silent = false}) async {
    if (!silent) {
      setState(() {
        _loading = true;
        _error = null;
      });
    }

    try {
      final allTopics = await _repository.fetchAllTopics();
      final recentReads = widget.isGuest
          ? const <RecentTopicRead>[]
          : await _repository.fetchRecentTopics();

      final tagSet = <String>{};
      for (final topic in allTopics) {
        tagSet.addAll(topic.tags);
      }
      final sortedTags = tagSet.toList()..sort();

      if (!mounted) return;
      setState(() {
        _allTopics = allTopics;
        _recentReads = recentReads;
        _availableTags = sortedTags;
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

  List<TopicItem> get _filteredTopics {
    final lower = _query.trim().toLowerCase();
    return _allTopics.where((topic) {
      final matchesTag =
          _selectedTag.isEmpty || topic.tags.contains(_selectedTag);
      if (!matchesTag) return false;
      if (lower.isEmpty) return true;
      final inTitle = topic.title.toLowerCase().contains(lower);
      final inSummary = topic.summary.toLowerCase().contains(lower);
      final inTags = topic.tags.any((tag) => tag.toLowerCase().contains(lower));
      return inTitle || inSummary || inTags;
    }).toList();
  }

  bool get _isFiltering => _query.trim().isNotEmpty || _selectedTag.isNotEmpty;

  void _clearFilters() {
    _searchController.clear();
    setState(() {
      _query = '';
      _selectedTag = '';
    });
  }

  Future<void> _openTopic(TopicItem topic) async {
    await Navigator.of(context).push<void>(
      MaterialPageRoute<void>(
        builder: (_) => TopicDetailScreen(
          topic: topic,
          isGuest: widget.isGuest,
          onRequestSignIn: widget.onRequestSignIn,
          onRecordedRead: widget.onTopicRead,
          onProgressChanged: widget.onProgressChanged,
        ),
      ),
    );
    await _loadTopics(silent: true);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Topic Library')),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(strokeWidth: 2.5));
    }

    if (_error != null) {
      return ErrorStateView(
        title: 'Could not load topics',
        message: _error!,
        onRetry: _loadTopics,
      );
    }

    final popularTopics = _allTopics.take(8).toList();
    final filtered = _filteredTopics;

    return RefreshIndicator(
      color: AppColors.cobalt,
      onRefresh: _loadTopics,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
        children: [
          _buildSearchCard(),
          const SizedBox(height: 20),
          if (_isFiltering) ...[
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  '${filtered.length} matching ${filtered.length == 1 ? 'topic' : 'topics'}',
                  style: AppTheme.serif(fontSize: 21, color: AppColors.slate),
                ),
                TextButton(
                  onPressed: _clearFilters,
                  child: const Text('Clear'),
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (filtered.isEmpty)
              EditorialCard(
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    Text(
                      'No topics matched your search.',
                      style: AppTheme.body(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: AppColors.slate,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Try simpler words like subnet, DNS, VLAN, or NAT.',
                      textAlign: TextAlign.center,
                      style: AppTheme.body(
                        fontSize: 13,
                        color: AppColors.muted,
                      ),
                    ),
                  ],
                ),
              )
            else
              ...filtered.map(
                (topic) => Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _TopicRowCard(
                    topic: topic,
                    onTap: () => _openTopic(topic),
                  ),
                ),
              ),
          ] else ...[
            Row(
              children: [
                const Icon(Icons.schedule, size: 19, color: AppColors.cobalt),
                const SizedBox(width: 8),
                Text(
                  'Recently Read Topics',
                  style: AppTheme.serif(fontSize: 21, color: AppColors.slate),
                ),
              ],
            ),
            const SizedBox(height: 10),
            _buildRecentSection(),
            const SizedBox(height: 24),
            Row(
              children: [
                const Icon(
                  Icons.trending_up,
                  size: 19,
                  color: AppColors.cobalt,
                ),
                const SizedBox(width: 8),
                Text(
                  'Most Popular Topics',
                  style: AppTheme.serif(fontSize: 21, color: AppColors.slate),
                ),
              ],
            ),
            const SizedBox(height: 10),
            if (popularTopics.isEmpty)
              EditorialCard(
                child: Text(
                  'No topics are available yet.',
                  style: AppTheme.body(fontSize: 13.5, color: AppColors.muted),
                ),
              )
            else
              EditorialCard(
                padding: EdgeInsets.zero,
                child: Column(
                  children: [
                    for (var i = 0; i < popularTopics.length; i++) ...[
                      _PopularTopicTile(
                        rank: i + 1,
                        topic: popularTopics[i],
                        onTap: () => _openTopic(popularTopics[i]),
                      ),
                      if (i < popularTopics.length - 1) const Divider(),
                    ],
                  ],
                ),
              ),
          ],
        ],
      ),
    );
  }

  Widget _buildSearchCard() {
    return EditorialCard(
      borderColor: AppColors.borderStrong,
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          TextField(
            controller: _searchController,
            onChanged: (value) {
              setState(() {
                _query = value;
              });
            },
            decoration: InputDecoration(
              hintText: 'Search subnetting, OSPF, NAT, VLAN, DNS...',
              prefixIcon: const Icon(
                Icons.search,
                size: 20,
                color: AppColors.subtle,
              ),
              suffixIcon: _query.isNotEmpty
                  ? IconButton(
                      onPressed: () {
                        _searchController.clear();
                        setState(() {
                          _query = '';
                        });
                      },
                      icon: const Icon(
                        Icons.close,
                        size: 18,
                        color: AppColors.subtle,
                      ),
                    )
                  : null,
              filled: true,
              fillColor: AppColors.canvas,
            ),
          ),
          if (_availableTags.isNotEmpty) ...[
            const SizedBox(height: 12),
            SizedBox(
              height: 34,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: _availableTags.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final tag = _availableTags[index];
                  final selected = _selectedTag == tag;
                  return ChoiceChip(
                    label: Text(
                      tag,
                      style: AppTheme.mono(
                        fontSize: 11,
                        fontWeight: FontWeight.w500,
                        color: selected ? Colors.white : AppColors.secondary,
                      ),
                    ),
                    selected: selected,
                    onSelected: (_) {
                      setState(() {
                        _selectedTag = selected ? '' : tag;
                      });
                    },
                    selectedColor: AppColors.cobalt,
                    backgroundColor: AppColors.canvas,
                    showCheckmark: false,
                    side: BorderSide(
                      color: selected ? AppColors.cobalt : AppColors.border,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(999),
                    ),
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                  );
                },
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildRecentSection() {
    if (widget.isGuest) {
      return EditorialCard(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Sync your reading history',
              style: AppTheme.body(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: AppColors.slate,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              'Sign in to see the topics you read recently on both Android and the web.',
              style: AppTheme.body(
                fontSize: 13,
                height: 1.45,
                color: AppColors.muted,
              ),
            ),
            const SizedBox(height: 10),
            TextButton(
              onPressed: widget.onRequestSignIn,
              style: TextButton.styleFrom(
                padding: EdgeInsets.zero,
                minimumSize: Size.zero,
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
              ),
              child: const Text('Sign In'),
            ),
          ],
        ),
      );
    }

    if (_recentReads.isEmpty) {
      return EditorialCard(
        padding: const EdgeInsets.all(18),
        child: Column(
          children: [
            const Icon(
              Icons.menu_book_outlined,
              size: 24,
              color: AppColors.subtle,
            ),
            const SizedBox(height: 8),
            Text(
              'No recently read topics yet',
              style: AppTheme.body(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: AppColors.slate,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              'Open any topic below to start building your quick-reference list.',
              textAlign: TextAlign.center,
              style: AppTheme.body(fontSize: 12.5, color: AppColors.muted),
            ),
          ],
        ),
      );
    }

    return EditorialCard(
      padding: EdgeInsets.zero,
      child: Column(
        children: [
          for (var i = 0; i < _recentReads.length; i++) ...[
            InkWell(
              onTap: () => _openTopic(_recentReads[i].topic),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _recentReads[i].topic.title,
                            style: AppTheme.body(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: AppColors.slate,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Text(
                            _recentReads[i].topic.summary,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: AppTheme.body(
                              fontSize: 12.5,
                              height: 1.4,
                              color: AppColors.muted,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    Text(
                      formatRelativeDay(_recentReads[i].lastReadAt),
                      style: AppTheme.body(
                        fontSize: 11.5,
                        color: AppColors.subtle,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            if (i < _recentReads.length - 1) const Divider(),
          ],
        ],
      ),
    );
  }
}

class _PopularTopicTile extends StatelessWidget {
  const _PopularTopicTile({
    required this.rank,
    required this.topic,
    required this.onTap,
  });

  final int rank;
  final TopicItem topic;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 30,
              height: 30,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: AppColors.canvas,
                borderRadius: BorderRadius.circular(6),
                border: Border.all(color: AppColors.border),
              ),
              child: Text(
                rank.toString().padLeft(2, '0'),
                style: AppTheme.mono(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w600,
                  color: AppColors.cobalt,
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Text(
                          topic.title,
                          style: AppTheme.serif(
                            fontSize: 17,
                            color: AppColors.slate,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        '${topic.readCount} reads',
                        style: AppTheme.mono(
                          fontSize: 11,
                          color: AppColors.subtle,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    topic.summary,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: AppTheme.body(
                      fontSize: 13,
                      height: 1.45,
                      color: AppColors.muted,
                    ),
                  ),
                  if (topic.tags.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: topic.tags
                          .take(3)
                          .map(
                            (tag) => StatusBadge.neutral(
                              label: tag,
                              useMono: true,
                            ),
                          )
                          .toList(),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _TopicRowCard extends StatelessWidget {
  const _TopicRowCard({required this.topic, required this.onTap});

  final TopicItem topic;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return EditorialCard(
      onTap: onTap,
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  topic.title,
                  style: AppTheme.serif(fontSize: 18, color: AppColors.slate),
                ),
              ),
              const SizedBox(width: 8),
              Text(
                '${topic.readCount} reads',
                style: AppTheme.mono(fontSize: 11, color: AppColors.subtle),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            topic.summary,
            style: AppTheme.body(
              fontSize: 13,
              height: 1.5,
              color: AppColors.muted,
            ),
          ),
          if (topic.tags.isNotEmpty) ...[
            const SizedBox(height: 10),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: topic.tags
                  .take(4)
                  .map((tag) => StatusBadge.neutral(label: tag, useMono: true))
                  .toList(),
            ),
          ],
        ],
      ),
    );
  }
}
