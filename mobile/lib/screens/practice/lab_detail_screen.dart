import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';

class LabDetailScreen extends StatelessWidget {
  const LabDetailScreen({
    super.key,
    required this.lab,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.onAttemptSaved,
  });

  final PracticeLabItem lab;
  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final VoidCallback onAttemptSaved;

  @override
  Widget build(BuildContext context) {
    final Widget body;
    switch (lab.labType) {
      case 'quiz':
        body = _ScenarioQuizView(
          lab: lab,
          isGuest: isGuest,
          onRequestSignIn: onRequestSignIn,
          onAttemptSaved: onAttemptSaved,
        );
      case 'ctf':
        body = _FlagChallengeView(
          lab: lab,
          isGuest: isGuest,
          isCliMode: false,
          onRequestSignIn: onRequestSignIn,
          onAttemptSaved: onAttemptSaved,
        );
      case 'cli_terminal':
        body = _FlagChallengeView(
          lab: lab,
          isGuest: isGuest,
          isCliMode: true,
          onRequestSignIn: onRequestSignIn,
          onAttemptSaved: onAttemptSaved,
        );
      case 'packet_flow':
        body = _PacketFlowView(
          lab: lab,
          isGuest: isGuest,
          onRequestSignIn: onRequestSignIn,
          onAttemptSaved: onAttemptSaved,
        );
      default:
        body = _FlagChallengeView(
          lab: lab,
          isGuest: isGuest,
          isCliMode: false,
          onRequestSignIn: onRequestSignIn,
          onAttemptSaved: onAttemptSaved,
        );
    }

    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: Text(lab.typeLabel)),
      body: body,
    );
  }
}

class _QuizQuestion {
  const _QuizQuestion({
    required this.topic,
    required this.question,
    required this.options,
    required this.correctIndex,
    required this.explanation,
  });

  final String topic;
  final String question;
  final List<String> options;
  final int correctIndex;
  final String explanation;
}

const List<_QuizQuestion> _kDefaultQuizQuestions = [
  _QuizQuestion(
    topic: 'Layer 1 Check',
    question:
        'A staff laptop shows no link light where its Ethernet cable plugs into the wall switch. What should you check first?',
    options: [
      'Replace the office router',
      'Check the physical cable, wall jack, and switch port status',
      'Reinstall DNS on the server',
    ],
    correctIndex: 1,
    explanation:
        'Always troubleshoot from the bottom up. No link light points straight to Layer 1: a loose cable, bad patch cord, or disabled switch port.',
  ),
  _QuizQuestion(
    topic: 'VLAN Isolation',
    question:
        'One desk PC was moved to a new switch port and can no longer reach its department printer or gateway, even though the link light is green. What is a common cause?',
    options: [
      'The port is assigned to the wrong VLAN',
      'The fiber cable is too long',
      'The server clock is off by two seconds',
    ],
    correctIndex: 0,
    explanation:
        'If the new switch port sits in VLAN 1 instead of the staff VLAN, the PC stays isolated from its expected subnet and gateway.',
  ),
  _QuizQuestion(
    topic: 'DNS vs. Routing',
    question:
        'You can ping 8.8.8.8, but opening websites by name fails in the browser. Which service is most likely broken?',
    options: ['STP', 'DNS', 'Port Security'],
    correctIndex: 1,
    explanation:
        'Pinging an IP proves routing and internet access work. Failing only on website names points directly to DNS lookup settings.',
  ),
  _QuizQuestion(
    topic: 'Gateway Check',
    question:
        'What is the smartest first IP to ping when separating a local office problem from an ISP outage?',
    options: [
      'Your local default gateway',
      'A random website overseas',
      'Your printer MAC address',
    ],
    correctIndex: 0,
    explanation:
        'Pinging your default gateway tells you right away whether the device can leave your local LAN successfully.',
  ),
  _QuizQuestion(
    topic: 'Cisco CLI',
    question:
        'Which command safely shows a quick table of every interface, its IP address, and its up/down status?',
    options: ['debug ip packet', 'show ip interface brief', 'reload'],
    correctIndex: 1,
    explanation:
        'show ip interface brief is fast, safe on busy routers, and summarizes IP and status health at a glance.',
  ),
  _QuizQuestion(
    topic: 'DHCP Relay',
    question:
        'A central DHCP server lives in VLAN 100, while new laptops boot in VLAN 10 and fail to get IP addresses. What router feature forwards those requests?',
    options: ['DHCP Relay (ip helper-address)', 'Telnet server', 'Static NAT'],
    correctIndex: 0,
    explanation:
        'Routers block broadcast traffic between VLANs. A DHCP relay converts the broadcast discovery into a unicast request sent to the DHCP server.',
  ),
];

List<_QuizQuestion> _parseQuizQuestions(Map<String, dynamic> config) {
  final rawList = config['questions'];
  if (rawList is! List) return _kDefaultQuizQuestions;

  final parsed = <_QuizQuestion>[];
  for (final entry in rawList) {
    if (entry is! Map) continue;
    final question = entry['question']?.toString();
    final rawOptions = entry['options'];
    final correctIdx = entry['correctIndex'];
    final explanation = entry['explanation']?.toString();
    if (question != null &&
        rawOptions is List &&
        correctIdx is num &&
        explanation != null) {
      final options = rawOptions.map((item) => item.toString()).toList();
      if (options.isNotEmpty) {
        parsed.add(
          _QuizQuestion(
            topic: entry['topic']?.toString() ?? 'Scenario',
            question: question,
            options: options,
            correctIndex: correctIdx.toInt().clamp(0, options.length - 1),
            explanation: explanation,
          ),
        );
      }
    }
  }
  return parsed.isNotEmpty ? parsed : _kDefaultQuizQuestions;
}

class _ScenarioQuizView extends StatefulWidget {
  const _ScenarioQuizView({
    required this.lab,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.onAttemptSaved,
  });

  final PracticeLabItem lab;
  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final VoidCallback onAttemptSaved;

  @override
  State<_ScenarioQuizView> createState() => _ScenarioQuizViewState();
}

class _ScenarioQuizViewState extends State<_ScenarioQuizView> {
  final _repository = OrionRepository();
  late final List<_QuizQuestion> _questions;
  late final int _passingScore;

  int _currentIndex = 0;
  int? _selectedOption;
  int _correctCount = 0;
  bool _finished = false;
  bool _saving = false;
  String? _saveMessage;
  String? _saveError;
  late bool _passed;
  late int _bestScore;

  @override
  void initState() {
    super.initState();
    _questions = _parseQuizQuestions(widget.lab.config);
    final rawPass = widget.lab.config['passing_score'];
    _passingScore = rawPass is num ? rawPass.toInt() : 80;
    _passed = widget.lab.attempt?.passed == true;
    _bestScore = widget.lab.attempt?.score ?? 0;
  }

  void _selectOption(int index) {
    if (_selectedOption != null) return;
    setState(() {
      _selectedOption = index;
      if (index == _questions[_currentIndex].correctIndex) {
        _correctCount += 1;
      }
    });
  }

  Future<void> _next() async {
    if (_currentIndex < _questions.length - 1) {
      setState(() {
        _currentIndex += 1;
        _selectedOption = null;
      });
      return;
    }

    final score = ((_correctCount / _questions.length) * 100).round();
    final passed = score >= _passingScore;

    setState(() {
      _finished = true;
      _saveMessage = null;
      _saveError = null;
    });

    if (widget.isGuest || !_repository.isSignedIn) {
      return;
    }

    setState(() {
      _saving = true;
    });

    try {
      final saved = await _repository.saveLabAttempt(
        labId: widget.lab.id,
        passed: passed,
        score: score,
      );
      if (!mounted) return;
      setState(() {
        _passed = saved.passed;
        _bestScore = saved.score;
        _saveMessage = passed
            ? 'Score saved ($score%). You passed this scenario quiz.'
            : 'Score saved ($score%). Score $_passingScore% or higher to pass.';
      });
      widget.onAttemptSaved();
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _saveError = err.toString().replaceFirst('Exception: ', '');
      });
    } finally {
      if (mounted) {
        setState(() {
          _saving = false;
        });
      }
    }
  }

  void _restart() {
    setState(() {
      _currentIndex = 0;
      _selectedOption = null;
      _correctCount = 0;
      _finished = false;
      _saveMessage = null;
      _saveError = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    if (_finished) {
      final score = ((_correctCount / _questions.length) * 100).round();
      final passedQuiz = score >= _passingScore;

      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          EditorialCard(
            padding: const EdgeInsets.all(22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'QUIZ SUMMARY',
                  style: AppTheme.body(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: AppColors.cobalt,
                    letterSpacing: 0.9,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'You scored $score% ($_correctCount / ${_questions.length})',
                  style: AppTheme.serif(fontSize: 25, color: AppColors.slate),
                ),
                const SizedBox(height: 6),
                Text(
                  'Passing score is $_passingScore%. ${passedQuiz ? 'You are ready to move on.' : 'Review the explanations and try again when ready.'}',
                  style: AppTheme.body(
                    fontSize: 13.5,
                    height: 1.5,
                    color: AppColors.muted,
                  ),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 10,
                  runSpacing: 6,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    if (passedQuiz)
                      StatusBadge.verified(label: 'Passed')
                    else
                      StatusBadge.amber(label: 'Needs Another Try'),
                    if (!widget.isGuest && _bestScore > 0)
                      Text(
                        'Best saved: $_bestScore%',
                        style: AppTheme.mono(
                          fontSize: 12,
                          color: AppColors.muted,
                        ),
                      ),
                  ],
                ),
                if (widget.isGuest) ...[
                  const SizedBox(height: 14),
                  EditorialBanner(
                    isInfo: true,
                    message: 'Sign in to save your quiz score to your account.',
                    actionLabel: 'Sign In',
                    onAction: () {
                      Navigator.of(context).popUntil((route) => route.isFirst);
                      widget.onRequestSignIn();
                    },
                  ),
                ],
                if (_saving) ...[
                  const SizedBox(height: 14),
                  const Center(
                    child: CircularProgressIndicator(strokeWidth: 2),
                  ),
                ],
                if (_saveError != null) ...[
                  const SizedBox(height: 14),
                  EditorialBanner(message: _saveError!),
                ],
                if (_saveMessage != null) ...[
                  const SizedBox(height: 14),
                  EditorialBanner(isSuccess: passedQuiz, message: _saveMessage!),
                ],
                const SizedBox(height: 20),
                FilledButton.icon(
                  onPressed: _restart,
                  icon: const Icon(Icons.refresh, size: 18),
                  label: const Text('Retake Quiz'),
                ),
              ],
            ),
          ),
        ],
      );
    }

    final question = _questions[_currentIndex];
    final answered = _selectedOption != null;
    final isRight = answered && _selectedOption == question.correctIndex;
    final progress = (_currentIndex + (answered ? 1 : 0)) / _questions.length;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
      children: [
        EditorialCard(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  StatusBadge.cobalt(label: question.topic),
                  Text(
                    'Question ${_currentIndex + 1} of ${_questions.length}',
                    style: AppTheme.mono(fontSize: 11.5, color: AppColors.muted),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ClipRRect(
                borderRadius: BorderRadius.circular(999),
                child: LinearProgressIndicator(value: progress, minHeight: 6),
              ),
              if (!widget.isGuest && (_passed || _bestScore > 0)) ...[
                const SizedBox(height: 10),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    if (_passed)
                      StatusBadge.verified(
                        label: 'Previously Passed',
                        icon: Icons.check_circle_outline,
                      )
                    else
                      const SizedBox.shrink(),
                    Text(
                      'Best: $_bestScore%',
                      style: AppTheme.mono(
                        fontSize: 11.5,
                        color: AppColors.subtle,
                      ),
                    ),
                  ],
                ),
              ],
              const SizedBox(height: 18),
              Text(
                question.question,
                style: AppTheme.serif(
                  fontSize: 21,
                  height: 1.3,
                  color: AppColors.slate,
                ),
              ),
              const SizedBox(height: 18),
              for (var i = 0; i < question.options.length; i++) ...[
                _buildOptionTile(question, i, answered),
                const SizedBox(height: 10),
              ],
              if (answered) ...[
                const SizedBox(height: 6),
                EditorialBanner(
                  isSuccess: isRight,
                  message:
                      '${isRight ? 'Correct. ' : 'Not quite right. '}${question.explanation}',
                ),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: _next,
                  icon: const Icon(Icons.arrow_forward, size: 17),
                  label: Text(
                    _currentIndex < _questions.length - 1
                        ? 'Next Question'
                        : 'Finish Quiz',
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildOptionTile(
    _QuizQuestion question,
    int index,
    bool answered,
  ) {
    final isSelected = _selectedOption == index;
    final isCorrectChoice = index == question.correctIndex;

    Color bg = AppColors.surface;
    Color border = AppColors.borderStrong;
    Color fg = AppColors.slate;

    if (answered) {
      if (isCorrectChoice) {
        bg = AppColors.verifiedTint;
        border = AppColors.verifiedBorder;
        fg = AppColors.verifiedText;
      } else if (isSelected && !isCorrectChoice) {
        bg = AppColors.amberTint;
        border = AppColors.amberBorder;
        fg = AppColors.amberText;
      } else {
        bg = AppColors.canvas;
        border = AppColors.border;
        fg = AppColors.subtle;
      }
    }

    return Material(
      color: bg,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10),
        side: BorderSide(color: border, width: 1),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: answered ? null : () => _selectOption(index),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
          child: Row(
            children: [
              Expanded(
                child: Text(
                  question.options[index],
                  style: AppTheme.body(
                    fontSize: 14,
                    fontWeight: answered && isCorrectChoice
                        ? FontWeight.w600
                        : FontWeight.w500,
                    color: fg,
                    height: 1.4,
                  ),
                ),
              ),
              if (answered && isCorrectChoice) ...[
                const SizedBox(width: 8),
                const Icon(
                  Icons.check_circle,
                  color: AppColors.verified,
                  size: 18,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _FlagChallengeView extends StatefulWidget {
  const _FlagChallengeView({
    required this.lab,
    required this.isGuest,
    required this.isCliMode,
    required this.onRequestSignIn,
    required this.onAttemptSaved,
  });

  final PracticeLabItem lab;
  final bool isGuest;
  final bool isCliMode;
  final VoidCallback onRequestSignIn;
  final VoidCallback onAttemptSaved;

  @override
  State<_FlagChallengeView> createState() => _FlagChallengeViewState();
}

class _FlagChallengeViewState extends State<_FlagChallengeView> {
  final _repository = OrionRepository();
  final _flagController = TextEditingController();
  final _commandController = TextEditingController();

  final List<String> _terminalLog = <String>[
    'OrionCampus Read-Only Switch Console',
    'Tap a quick command or type help to begin.',
  ];

  bool _verifying = false;
  bool _solved = false;
  String? _verifyMessage;
  String? _verifyError;

  String _ruleAction = 'permit';
  String _ruleProtocol = 'tcp';
  final _rulePortController = TextEditingController(text: '80');
  String? _ruleResultText;
  bool _ruleResultOk = false;

  @override
  void initState() {
    super.initState();
    _solved = widget.lab.attempt?.passed == true;
  }

  @override
  void dispose() {
    _flagController.dispose();
    _commandController.dispose();
    _rulePortController.dispose();
    super.dispose();
  }

  List<String> get _hints {
    final configHint = widget.lab.config['hint']?.toString();
    if (widget.isCliMode) {
      final targetVlan = widget.lab.config['target_vlan'] ?? 10;
      final targetPort = widget.lab.config['port'] ?? 'FastEthernet0/1';
      return [
        'Run show vlan brief in the console below to inspect VLAN $targetVlan and $targetPort.',
        'The output includes the verification flag once you inspect the VLAN table.',
      ];
    }
    return [
      if (configHint != null && configHint.isNotEmpty)
        configHint
      else
        'Check the TCP port used by HTTPS and watch for the deny-all rule.',
      'Regular HTTP uses TCP port 80. Secure HTTPS traffic uses TCP port 443.',
      'Use the ACL rule tester below to permit TCP port 443 before rule #20.',
    ];
  }

  void _runCliCommand(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return;
    final lower = trimmed.toLowerCase();
    final targetVlan = widget.lab.config['target_vlan'] ?? 10;
    final targetName =
        widget.lab.config['target_name']?.toString() ?? 'Office_Staff';
    final targetPort =
        widget.lab.config['port']?.toString() ?? 'FastEthernet0/1';

    final String output;
    if (lower == 'clear') {
      setState(() {
        _terminalLog
          ..clear()
          ..add('Console cleared. Type help to see commands.');
      });
      return;
    } else if (lower == 'help') {
      output =
          'Commands:\n  show ip interface brief\n  show vlan brief\n  show ip route\n  ping <ip>\n  clear';
    } else if (lower == 'show ip interface brief') {
      output =
          'Interface          IP-Address    Status\nFa0/1              unassigned    up/up\nFa0/2              unassigned    down/down\nGi0/1              unassigned    up/up\nVlan$targetVlan             192.168.$targetVlan.1  up/up';
    } else if (lower == 'show vlan brief') {
      output =
          'VLAN Name             Status  Ports\n1    default          active  Fa0/2, $targetPort\n$targetVlan   $targetName     active  (none)\n20   Guest_WiFi       active  Fa0/3, Fa0/4\n\n[Finding] $targetPort is in VLAN 1 instead of VLAN $targetVlan.\n[Flag] ORION{VLAN_${targetVlan}_READY}';
    } else if (lower == 'show ip route') {
      output =
          'S* 0.0.0.0/0 via 203.0.113.1\nC  192.168.$targetVlan.0/24 via Vlan$targetVlan\nC  192.168.20.0/24 via Vlan20';
    } else if (lower.startsWith('ping')) {
      final parts = trimmed.split(RegExp(r'\s+'));
      final target = parts.length > 1 ? parts[1] : '192.168.10.1';
      output = 'Reply from $target: time=2ms (3/3 received, 0% loss)';
    } else {
      output = 'Unknown command "$trimmed". Tap help to list commands.';
    }

    setState(() {
      _terminalLog.add('Core-SW1# $trimmed');
      _terminalLog.add(output);
    });
  }

  void _testAclRule() {
    final port = _rulePortController.text.trim();
    final ok = _ruleAction == 'permit' && _ruleProtocol == 'tcp' && port == '443';
    setState(() {
      _ruleResultOk = ok;
      _ruleResultText = ok
          ? 'HTTPS traffic restored (HTTP 200 OK). Recovered flag: ORION{PERMIT_TCP_443}'
          : 'Traffic is still blocked. Permit TCP traffic on port 443 before rule #20.';
    });
  }

  Future<void> _submitFlag() async {
    setState(() {
      _verifyMessage = null;
      _verifyError = null;
    });

    if (widget.isGuest || !_repository.isSignedIn) {
      setState(() {
        _verifyError =
            'Please sign in so the server can verify your flag and save progress.';
      });
      return;
    }

    final trimmed = _flagController.text.trim();
    if (trimmed.isEmpty) {
      setState(() {
        _verifyError = 'Enter a flag in the format ORION{...}.';
      });
      return;
    }

    setState(() {
      _verifying = true;
    });

    try {
      final matched = await _repository.verifyChallengeFlag(
        labId: widget.lab.id,
        submittedFlag: trimmed,
      );
      if (!mounted) return;
      if (matched) {
        setState(() {
          _solved = true;
          _verifyMessage = 'Flag verified on the server. Challenge solved.';
        });
        widget.onAttemptSaved();
      } else {
        setState(() {
          _verifyError =
              'That flag did not match. Check the hints and try again.';
        });
      }
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _verifyError = err.toString().replaceFirst('Exception: ', '');
      });
    } finally {
      if (mounted) {
        setState(() {
          _verifying = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final difficulty =
        widget.lab.config['difficulty']?.toString() ?? 'beginner';

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
      children: [
        EditorialCard(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      widget.lab.title,
                      style: AppTheme.serif(
                        fontSize: 22,
                        color: AppColors.slate,
                      ),
                    ),
                  ),
                  if (_solved)
                    StatusBadge.verified(
                      label: 'Solved',
                      icon: Icons.check_circle_outline,
                    ),
                ],
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  if (widget.lab.moduleNumber > 0)
                    StatusBadge.cobalt(
                      label: 'Module ${widget.lab.moduleNumber}',
                      useMono: true,
                    ),
                  StatusBadge.neutral(label: 'Level: $difficulty'),
                ],
              ),
              const SizedBox(height: 14),
              EditorialMarkdown(data: widget.lab.instructionsMarkdown),
            ],
          ),
        ),
        const SizedBox(height: 16),
        if (widget.isCliMode) _buildCliConsole() else _buildAclTester(),
        const SizedBox(height: 16),
        EditorialCard(
          padding: EdgeInsets.zero,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
                child: Text(
                  'Hints',
                  style: AppTheme.serif(fontSize: 19, color: AppColors.slate),
                ),
              ),
              for (var i = 0; i < _hints.length; i++)
                Theme(
                  data: Theme.of(
                    context,
                  ).copyWith(dividerColor: Colors.transparent),
                  child: ExpansionTile(
                    title: Text(
                      'Hint ${i + 1}',
                      style: AppTheme.body(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w600,
                        color: AppColors.slate,
                      ),
                    ),
                    children: [
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
                        child: Align(
                          alignment: Alignment.centerLeft,
                          child: Text(
                            _hints[i],
                            style: AppTheme.body(
                              fontSize: 13,
                              height: 1.5,
                              color: AppColors.muted,
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        EditorialCard(
          borderColor: AppColors.borderStrong,
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Submit Flag',
                style: AppTheme.serif(fontSize: 20, color: AppColors.slate),
              ),
              const SizedBox(height: 6),
              Text(
                'Flags are verified on the server using a secure SHA-256 check. Format: ORION{...}',
                style: AppTheme.body(
                  fontSize: 13,
                  height: 1.5,
                  color: AppColors.muted,
                ),
              ),
              if (widget.isGuest) ...[
                const SizedBox(height: 12),
                EditorialBanner(
                  isInfo: true,
                  message: 'Sign in to verify flags and record your progress.',
                  actionLabel: 'Sign In',
                  onAction: () {
                    Navigator.of(context).popUntil((route) => route.isFirst);
                    widget.onRequestSignIn();
                  },
                ),
              ],
              if (_verifyError != null) ...[
                const SizedBox(height: 12),
                EditorialBanner(message: _verifyError!),
              ],
              if (_verifyMessage != null) ...[
                const SizedBox(height: 12),
                EditorialBanner(isSuccess: true, message: _verifyMessage!),
              ],
              const SizedBox(height: 14),
              TextField(
                controller: _flagController,
                style: AppTheme.mono(fontSize: 14, color: AppColors.slate),
                decoration: const InputDecoration(hintText: 'ORION{...}'),
              ),
              const SizedBox(height: 12),
              FilledButton(
                onPressed: _verifying ? null : _submitFlag,
                child: _verifying
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: Colors.white,
                        ),
                      )
                    : const Text('Verify Flag'),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildAclTester() {
    return EditorialCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Current Firewall Rules (ACL 110)',
            style: AppTheme.serif(fontSize: 19, color: AppColors.slate),
          ),
          const SizedBox(height: 10),
          Container(
            decoration: BoxDecoration(
              color: AppColors.canvas,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.border),
            ),
            padding: const EdgeInsets.all(12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Rule 10:  permit tcp any port 80 (HTTP)',
                  style: AppTheme.mono(fontSize: 12, color: AppColors.verified),
                ),
                const SizedBox(height: 6),
                Text(
                  'Rule 20:  deny ip any (Blocks HTTPS)',
                  style: AppTheme.mono(fontSize: 12, color: AppColors.amber),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Text(
            'Test a missing rule at Rule 15:',
            style: AppTheme.body(
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: AppColors.slate,
            ),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: _ruleAction,
                  decoration: const InputDecoration(labelText: 'Action'),
                  items: const [
                    DropdownMenuItem(value: 'permit', child: Text('permit')),
                    DropdownMenuItem(value: 'deny', child: Text('deny')),
                  ],
                  onChanged: (value) {
                    if (value != null) setState(() => _ruleAction = value);
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: _ruleProtocol,
                  decoration: const InputDecoration(labelText: 'Protocol'),
                  items: const [
                    DropdownMenuItem(value: 'tcp', child: Text('tcp')),
                    DropdownMenuItem(value: 'udp', child: Text('udp')),
                    DropdownMenuItem(value: 'icmp', child: Text('icmp')),
                  ],
                  onChanged: (value) {
                    if (value != null) setState(() => _ruleProtocol = value);
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: TextField(
                  controller: _rulePortController,
                  keyboardType: TextInputType.number,
                  style: AppTheme.mono(fontSize: 13, color: AppColors.slate),
                  decoration: const InputDecoration(labelText: 'Port'),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          OutlinedButton(
            onPressed: _testAclRule,
            child: const Text('Test Rule'),
          ),
          if (_ruleResultText != null) ...[
            const SizedBox(height: 12),
            EditorialBanner(isSuccess: _ruleResultOk, message: _ruleResultText!),
          ],
        ],
      ),
    );
  }

  Widget _buildCliConsole() {
    const quickCommands = <String>[
      'help',
      'show ip interface brief',
      'show vlan brief',
      'show ip route',
      'clear',
    ];

    return EditorialCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Switch Console',
            style: AppTheme.serif(fontSize: 19, color: AppColors.slate),
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: quickCommands
                .map(
                  (cmd) => ActionChip(
                    label: Text(
                      cmd,
                      style: AppTheme.mono(
                        fontSize: 11,
                        color: AppColors.secondary,
                      ),
                    ),
                    backgroundColor: AppColors.canvas,
                    side: const BorderSide(color: AppColors.border),
                    onPressed: () => _runCliCommand(cmd),
                  ),
                )
                .toList(),
          ),
          const SizedBox(height: 12),
          Container(
            constraints: const BoxConstraints(minHeight: 160, maxHeight: 280),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.dividerLight,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.borderStrong),
            ),
            child: SingleChildScrollView(
              child: SelectableText(
                _terminalLog.join('\n\n'),
                style: AppTheme.mono(
                  fontSize: 12,
                  height: 1.45,
                  color: AppColors.slate,
                ),
              ),
            ),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _commandController,
                  style: AppTheme.mono(fontSize: 13, color: AppColors.slate),
                  decoration: const InputDecoration(
                    hintText: 'Type a command (for example: show vlan brief)',
                  ),
                  onSubmitted: (value) {
                    _runCliCommand(value);
                    _commandController.clear();
                  },
                ),
              ),
              const SizedBox(width: 8),
              SizedBox(
                width: 78,
                child: FilledButton(
                  onPressed: () {
                    _runCliCommand(_commandController.text);
                    _commandController.clear();
                  },
                  child: const Text('Run'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _PacketFlowView extends StatefulWidget {
  const _PacketFlowView({
    required this.lab,
    required this.isGuest,
    required this.onRequestSignIn,
    required this.onAttemptSaved,
  });

  final PracticeLabItem lab;
  final bool isGuest;
  final VoidCallback onRequestSignIn;
  final VoidCallback onAttemptSaved;

  @override
  State<_PacketFlowView> createState() => _PacketFlowViewState();
}

class _PacketFlowViewState extends State<_PacketFlowView> {
  final _repository = OrionRepository();

  static const _stages = <Map<String, String>>[
    {
      'layer': 'Application Layer',
      'summary':
          'Your browser asks DNS for the server IP, then prepares an HTTP GET request for the page.',
      'header': 'HTTP Data: GET /course HTTP/1.1',
    },
    {
      'layer': 'Transport Layer (TCP)',
      'summary':
          'TCP splits the request into segments and adds source and destination port numbers.',
      'header': 'TCP Header (Port 51422 -> 80) + HTTP Data',
    },
    {
      'layer': 'Network Layer (IP)',
      'summary':
          'IP wraps the segment with your laptop IP and the remote web server IP.',
      'header': 'IP Header (192.168.10.25 -> 203.0.113.40) + TCP + Data',
    },
    {
      'layer': 'Data Link Layer (Ethernet)',
      'summary':
          'Your laptop adds a MAC frame pointing to the local default gateway router.',
      'header': 'MAC Frame (Laptop -> Router) + IP + TCP + Data',
    },
    {
      'layer': 'Switch and Router Hop',
      'summary':
          'The router strips the old MAC header, checks its routing table, and writes a fresh MAC header for the next hop.',
      'header': 'New MAC Frame (Router -> ISP) + IP (unchanged)',
    },
    {
      'layer': 'Server Arrival',
      'summary':
          'The server checks the MAC frame, IP header, and TCP port, then hands the clean HTTP request to the web app.',
      'header': 'Readable HTTP GET request received',
    },
  ];

  int _stageIndex = 0;
  bool _saving = false;
  bool _passed = false;
  String? _statusMessage;

  @override
  void initState() {
    super.initState();
    _passed = widget.lab.attempt?.passed == true;
  }

  Future<void> _markCompleted() async {
    if (widget.isGuest || !_repository.isSignedIn) {
      setState(() {
        _statusMessage = 'Sign in to save your packet flow completion.';
      });
      return;
    }

    setState(() {
      _saving = true;
      _statusMessage = null;
    });

    try {
      await _repository.saveLabAttempt(
        labId: widget.lab.id,
        passed: true,
        score: 100,
      );
      if (!mounted) return;
      setState(() {
        _passed = true;
        _statusMessage = 'Packet flow walkthrough completed and saved.';
      });
      widget.onAttemptSaved();
    } catch (err) {
      if (!mounted) return;
      setState(() {
        _statusMessage = err.toString().replaceFirst('Exception: ', '');
      });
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
    final stage = _stages[_stageIndex];
    final isLast = _stageIndex == _stages.length - 1;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
      children: [
        EditorialCard(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  StatusBadge.cobalt(
                    label: 'Step ${_stageIndex + 1} of ${_stages.length}',
                    useMono: true,
                  ),
                  if (_passed)
                    StatusBadge.verified(
                      label: 'Completed',
                      icon: Icons.check_circle_outline,
                    ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                widget.lab.title,
                style: AppTheme.serif(fontSize: 22, color: AppColors.slate),
              ),
              const SizedBox(height: 8),
              ClipRRect(
                borderRadius: BorderRadius.circular(999),
                child: LinearProgressIndicator(
                  value: (_stageIndex + 1) / _stages.length,
                  minHeight: 6,
                ),
              ),
              const SizedBox(height: 18),
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.canvas,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      stage['layer']!,
                      style: AppTheme.serif(
                        fontSize: 19,
                        color: AppColors.slate,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      stage['summary']!,
                      style: AppTheme.body(
                        fontSize: 14,
                        height: 1.55,
                        color: AppColors.body,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: AppColors.cobaltTint,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: AppColors.cobaltBorder),
                      ),
                      child: Text(
                        stage['header']!,
                        style: AppTheme.mono(
                          fontSize: 12,
                          color: AppColors.cobalt,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              if (_statusMessage != null) ...[
                const SizedBox(height: 14),
                EditorialBanner(
                  isSuccess: _passed && !widget.isGuest,
                  isInfo: widget.isGuest,
                  message: _statusMessage!,
                ),
              ],
              const SizedBox(height: 18),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _stageIndex == 0
                          ? null
                          : () {
                              setState(() {
                                _stageIndex -= 1;
                              });
                            },
                      child: const Text('Previous'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: isLast
                        ? FilledButton(
                            onPressed: _saving ? null : _markCompleted,
                            child: _saving
                                ? const SizedBox(
                                    width: 16,
                                    height: 16,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                      color: Colors.white,
                                    ),
                                  )
                                : const Text('Mark Complete'),
                          )
                        : FilledButton(
                            onPressed: () {
                              setState(() {
                                _stageIndex += 1;
                              });
                            },
                            child: const Text('Next Step'),
                          ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}
