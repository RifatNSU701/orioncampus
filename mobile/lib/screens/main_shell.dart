import 'package:flutter/material.dart';

import '../theme/app_theme.dart';
import 'account/account_screen.dart';
import 'course/course_screen.dart';
import 'practice/practice_screen.dart';
import 'topics/topics_screen.dart';

class MainShell extends StatefulWidget {
  const MainShell({
    super.key,
    required this.isGuest,
    required this.onRequestSignIn,
  });

  final bool isGuest;
  final VoidCallback onRequestSignIn;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _selectedIndex = 0;

  final _courseRevision = ValueNotifier<int>(0);
  final _topicsRevision = ValueNotifier<int>(0);
  final _practiceRevision = ValueNotifier<int>(0);

  @override
  void dispose() {
    _courseRevision.dispose();
    _topicsRevision.dispose();
    _practiceRevision.dispose();
    super.dispose();
  }

  void _notifyProgressChanged() {
    _courseRevision.value++;
    _practiceRevision.value++;
  }

  void _notifyTopicsChanged() {
    _topicsRevision.value++;
  }

  @override
  Widget build(BuildContext context) {
    final pages = <Widget>[
      CourseScreen(
        isGuest: widget.isGuest,
        onRequestSignIn: widget.onRequestSignIn,
        revision: _courseRevision,
        onProgressChanged: _notifyProgressChanged,
      ),
      TopicsScreen(
        isGuest: widget.isGuest,
        onRequestSignIn: widget.onRequestSignIn,
        revision: _topicsRevision,
        onTopicRead: _notifyTopicsChanged,
        onProgressChanged: _notifyProgressChanged,
      ),
      PracticeScreen(
        isGuest: widget.isGuest,
        onRequestSignIn: widget.onRequestSignIn,
        revision: _practiceRevision,
        onLabUpdated: _notifyProgressChanged,
      ),
      AccountScreen(
        isGuest: widget.isGuest,
        onRequestSignIn: widget.onRequestSignIn,
        courseRevision: _courseRevision,
        practiceRevision: _practiceRevision,
      ),
    ];

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: IndexedStack(index: _selectedIndex, children: pages),
      bottomNavigationBar: DecoratedBox(
        decoration: const BoxDecoration(
          color: AppColors.surface,
          border: Border(top: BorderSide(color: AppColors.border, width: 1)),
        ),
        child: NavigationBar(
          selectedIndex: _selectedIndex,
          onDestinationSelected: (index) {
            setState(() {
              _selectedIndex = index;
            });
          },
          destinations: const [
            NavigationDestination(
              icon: Icon(Icons.menu_book_outlined),
              selectedIcon: Icon(Icons.menu_book),
              label: 'Course',
            ),
            NavigationDestination(
              icon: Icon(Icons.library_books_outlined),
              selectedIcon: Icon(Icons.library_books),
              label: 'Topics',
            ),
            NavigationDestination(
              icon: Icon(Icons.science_outlined),
              selectedIcon: Icon(Icons.science),
              label: 'Practice',
            ),
            NavigationDestination(
              icon: Icon(Icons.person_outline),
              selectedIcon: Icon(Icons.person),
              label: 'Account',
            ),
          ],
        ),
      ),
    );
  }
}
