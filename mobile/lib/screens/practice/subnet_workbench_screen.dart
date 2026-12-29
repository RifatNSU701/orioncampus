import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../models/orion_models.dart';
import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';

class _SubnetResult {
  const _SubnetResult({
    required this.ipNormalized,
    required this.networkAddress,
    required this.firstUsable,
    required this.lastUsable,
    required this.broadcastAddress,
    required this.subnetMask,
    required this.wildcardMask,
    required this.totalAddresses,
    required this.usableHosts,
    required this.binary32,
  });

  final String ipNormalized;
  final String networkAddress;
  final String firstUsable;
  final String lastUsable;
  final String broadcastAddress;
  final String subnetMask;
  final String wildcardMask;
  final int totalAddresses;
  final int usableHosts;
  final String binary32;
}

class _DrillQuestion {
  const _DrillQuestion({
    required this.id,
    required this.cidrBlock,
    required this.prompt,
    required this.answer,
    required this.placeholder,
    required this.explanation,
  });

  final String id;
  final String cidrBlock;
  final String prompt;
  final String answer;
  final String placeholder;
  final String explanation;
}

const List<_DrillQuestion> _kDrillQuestions = [
  _DrillQuestion(
    id: 'q24-usable',
    cidrBlock: '192.168.10.0/24',
    prompt: 'How many usable host IP addresses are inside 192.168.10.0/24?',
    answer: '254',
    placeholder: 'Example: 254',
    explanation:
        'A /24 leaves 8 host bits (32 - 24 = 8). 2^8 = 256 total addresses. Subtract 2 for the network and broadcast addresses to get 254 usable hosts.',
  ),
  _DrillQuestion(
    id: 'q25-broadcast',
    cidrBlock: '10.0.5.0/25',
    prompt: 'What is the broadcast address of 10.0.5.0/25?',
    answer: '10.0.5.127',
    placeholder: 'Example: 10.0.5.127',
    explanation:
        'A /25 splits a /24 into two blocks of 128 addresses (0..127 and 128..255). The last address of the first block is 10.0.5.127.',
  ),
  _DrillQuestion(
    id: 'q26-last-usable',
    cidrBlock: '192.168.20.0/26',
    prompt: 'What is the last usable host IP in 192.168.20.0/26?',
    answer: '192.168.20.62',
    placeholder: 'Example: 192.168.20.62',
    explanation:
        'A /26 holds 64 addresses (0..63). 192.168.20.0 is the network address and 192.168.20.63 is broadcast, so the last usable IP is 192.168.20.62.',
  ),
  _DrillQuestion(
    id: 'q27-network',
    cidrBlock: '172.16.4.38/27',
    prompt: 'Which network address does 172.16.4.38/27 belong to?',
    answer: '172.16.4.32',
    placeholder: 'Example: 172.16.4.32',
    explanation:
        'A /27 steps in blocks of 32 (0, 32, 64, 96...). Because 38 sits between 32 and 63, its network address is 172.16.4.32.',
  ),
  _DrillQuestion(
    id: 'q30-mask',
    cidrBlock: '10.255.0.0/30',
    prompt: 'What is the dotted-decimal subnet mask for a /30 router link?',
    answer: '255.255.255.252',
    placeholder: 'Example: 255.255.255.252',
    explanation:
        'A /30 leaves 2 host bits (block size 4, 2 usable IPs). 256 - 4 = 252 in the last octet, so the mask is 255.255.255.252.',
  ),
];

class SubnetWorkbenchScreen extends StatefulWidget {
  const SubnetWorkbenchScreen({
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
  State<SubnetWorkbenchScreen> createState() => _SubnetWorkbenchScreenState();
}

class _SubnetWorkbenchScreenState extends State<SubnetWorkbenchScreen> {
  final _repository = OrionRepository();
  final _ipController = TextEditingController(text: '192.168.10.25');
  final Map<String, TextEditingController> _drillControllers = {
    for (final q in _kDrillQuestions) q.id: TextEditingController(),
  };

  int _selectedTab = 0;
  int _cidr = 26;
  bool _drillSubmitted = false;
  bool _saving = false;
  String? _saveMessage;
  String? _saveError;
  late bool _passed;
  late int _bestScore;

  @override
  void initState() {
    super.initState();
    _passed = widget.lab.attempt?.passed == true;
    _bestScore = widget.lab.attempt?.score ?? 0;
  }

  @override
  void dispose() {
    _ipController.dispose();
    for (final controller in _drillControllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  int? _parseIpv4(String raw) {
    final parts = raw.trim().split('.');
    if (parts.length != 4) return null;
    var value = 0;
    for (final part in parts) {
      if (part.isEmpty || part.length > 3) return null;
      final parsed = int.tryParse(part);
      if (parsed == null || parsed < 0 || parsed > 255) return null;
      if (!RegExp(r'^\d+$').hasMatch(part)) return null;
      value = ((value << 8) | parsed) & 0xFFFFFFFF;
    }
    return value;
  }

  String _intToIpv4(int value) {
    final a = (value >> 24) & 0xFF;
    final b = (value >> 16) & 0xFF;
    final c = (value >> 8) & 0xFF;
    final d = value & 0xFF;
    return '$a.$b.$c.$d';
  }

  String _formatWithCommas(int number) {
    final digits = number.toString();
    final buffer = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      final posFromEnd = digits.length - i;
      buffer.write(digits[i]);
      if (posFromEnd > 1 && posFromEnd % 3 == 1) {
        buffer.write(',');
      }
    }
    return buffer.toString();
  }

  _SubnetResult? _calculateSubnet(String ipRaw, int prefix) {
    final ipInt = _parseIpv4(ipRaw);
    if (ipInt == null) return null;

    final safePrefix = prefix.clamp(8, 30);
    final maskInt = (0xFFFFFFFF << (32 - safePrefix)) & 0xFFFFFFFF;
    final wildcardInt = (~maskInt) & 0xFFFFFFFF;
    final networkInt = (ipInt & maskInt) & 0xFFFFFFFF;
    final broadcastInt = (networkInt | wildcardInt) & 0xFFFFFFFF;
    final totalAddresses = math.pow(2, 32 - safePrefix).toInt();
    final usableHosts = math.max(0, totalAddresses - 2);
    final firstUsableInt = (networkInt + 1) & 0xFFFFFFFF;
    final lastUsableInt = (broadcastInt - 1) & 0xFFFFFFFF;

    return _SubnetResult(
      ipNormalized: _intToIpv4(ipInt),
      networkAddress: _intToIpv4(networkInt),
      firstUsable: _intToIpv4(firstUsableInt),
      lastUsable: _intToIpv4(lastUsableInt),
      broadcastAddress: _intToIpv4(broadcastInt),
      subnetMask: _intToIpv4(maskInt),
      wildcardMask: _intToIpv4(wildcardInt),
      totalAddresses: totalAddresses,
      usableHosts: usableHosts,
      binary32: ipInt.toRadixString(2).padLeft(32, '0'),
    );
  }

  int _countCorrectDrillAnswers() {
    var correct = 0;
    for (final q in _kDrillQuestions) {
      if (_drillControllers[q.id]!.text.trim() == q.answer) {
        correct += 1;
      }
    }
    return correct;
  }

  Future<void> _submitDrill() async {
    final correctCount = _countCorrectDrillAnswers();
    final score = ((correctCount / _kDrillQuestions.length) * 100).round();
    final passed = score >= 80;

    setState(() {
      _drillSubmitted = true;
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
            ? 'Score saved ($score%). You passed this subnetting drill.'
            : 'Score saved ($score%). Score 80% or higher to pass.';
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

  void _resetDrill() {
    for (final controller in _drillControllers.values) {
      controller.clear();
    }
    setState(() {
      _drillSubmitted = false;
      _saveMessage = null;
      _saveError = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Subnetting Workbench')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
        children: [
          EditorialCard(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: _selectedTab == 0
                          ? FilledButton(
                              onPressed: () {},
                              child: const Text('Explorer'),
                            )
                          : OutlinedButton(
                              onPressed: () {
                                setState(() {
                                  _selectedTab = 0;
                                });
                              },
                              child: const Text('Explorer'),
                            ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: _selectedTab == 1
                          ? FilledButton(
                              onPressed: () {},
                              child: const Text('Graded Drill'),
                            )
                          : OutlinedButton(
                              onPressed: () {
                                setState(() {
                                  _selectedTab = 1;
                                });
                              },
                              child: const Text('Graded Drill'),
                            ),
                    ),
                  ],
                ),
                if (!widget.isGuest && (_passed || _bestScore > 0)) ...[
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      if (_passed)
                        StatusBadge.verified(
                          label: 'Passed',
                          icon: Icons.check_circle_outline,
                        )
                      else
                        StatusBadge.amber(label: 'In Progress'),
                      Text(
                        'Best score: $_bestScore%',
                        style: AppTheme.mono(
                          fontSize: 12,
                          color: AppColors.muted,
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          if (_selectedTab == 0) _buildExplorer() else _buildDrill(),
        ],
      ),
    );
  }

  Widget _buildExplorer() {
    final result = _calculateSubnet(_ipController.text, _cidr);

    return EditorialCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'IPv4 Subnet Explorer',
            style: AppTheme.serif(fontSize: 22, color: AppColors.slate),
          ),
          const SizedBox(height: 6),
          Text(
            'Enter an IPv4 address and slide the prefix length from /8 to /30 to inspect network and host details.',
            style: AppTheme.body(
              fontSize: 13,
              height: 1.5,
              color: AppColors.muted,
            ),
          ),
          const SizedBox(height: 18),
          Text(
            'IPV4 ADDRESS',
            style: AppTheme.body(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: AppColors.muted,
              letterSpacing: 0.7,
            ),
          ),
          const SizedBox(height: 6),
          TextField(
            controller: _ipController,
            keyboardType: TextInputType.number,
            style: AppTheme.mono(fontSize: 15, color: AppColors.slate),
            decoration: const InputDecoration(hintText: '192.168.10.25'),
            onChanged: (_) => setState(() {}),
          ),
          const SizedBox(height: 18),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'CIDR PREFIX',
                style: AppTheme.body(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: AppColors.muted,
                  letterSpacing: 0.7,
                ),
              ),
              StatusBadge.cobalt(label: '/$_cidr', useMono: true),
            ],
          ),
          Slider(
            value: _cidr.toDouble(),
            min: 8,
            max: 30,
            divisions: 22,
            label: '/$_cidr',
            onChanged: (value) {
              setState(() {
                _cidr = value.round();
              });
            },
          ),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: ['/8', '/16', '/24', '/26', '/30']
                .map(
                  (label) => Text(
                    label,
                    style: AppTheme.mono(fontSize: 11, color: AppColors.subtle),
                  ),
                )
                .toList(),
          ),
          const SizedBox(height: 18),
          if (result == null)
            const EditorialBanner(
              message:
                  'Please enter a valid IPv4 address with four numbers from 0 to 255.',
            )
          else ...[
            _buildBinaryMap(result),
            const SizedBox(height: 16),
            GridView.count(
              crossAxisCount: 2,
              crossAxisSpacing: 10,
              mainAxisSpacing: 10,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              childAspectRatio: 1.55,
              children: [
                _ResultCell(
                  label: 'Network Address',
                  value: result.networkAddress,
                ),
                _ResultCell(
                  label: 'Broadcast Address',
                  value: result.broadcastAddress,
                ),
                _ResultCell(label: 'First Usable', value: result.firstUsable),
                _ResultCell(label: 'Last Usable', value: result.lastUsable),
                _ResultCell(label: 'Subnet Mask', value: result.subnetMask),
                _ResultCell(label: 'Wildcard Mask', value: result.wildcardMask),
                _ResultCell(
                  label: 'Usable Hosts',
                  value: _formatWithCommas(result.usableHosts),
                ),
                _ResultCell(label: 'Host Bits', value: '${32 - _cidr} bits'),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildBinaryMap(_SubnetResult result) {
    final octets = result.ipNormalized.split('.');
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.canvas,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '32-BIT BINARY MAP',
            style: AppTheme.body(
              fontSize: 11,
              fontWeight: FontWeight.w700,
              color: AppColors.slate,
              letterSpacing: 0.7,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            'Cobalt = Network bits ($_cidr)   |   White = Host bits (${32 - _cidr})',
            style: AppTheme.body(fontSize: 11.5, color: AppColors.muted),
          ),
          const SizedBox(height: 12),
          for (var octetIndex = 0; octetIndex < 4; octetIndex++) ...[
            Row(
              children: [
                SizedBox(
                  width: 38,
                  child: Text(
                    octets[octetIndex],
                    style: AppTheme.mono(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                      color: AppColors.slate,
                    ),
                  ),
                ),
                Expanded(
                  child: Row(
                    children: [
                      for (var bitOffset = 0; bitOffset < 8; bitOffset++)
                        Expanded(
                          child: Container(
                            margin: const EdgeInsets.symmetric(horizontal: 1.5),
                            height: 26,
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              color: (octetIndex * 8 + bitOffset) < _cidr
                                  ? AppColors.cobalt
                                  : AppColors.surface,
                              borderRadius: BorderRadius.circular(4),
                              border: Border.all(
                                color: (octetIndex * 8 + bitOffset) < _cidr
                                    ? AppColors.cobalt
                                    : AppColors.borderStrong,
                              ),
                            ),
                            child: Text(
                              result.binary32[octetIndex * 8 + bitOffset],
                              style: AppTheme.mono(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: (octetIndex * 8 + bitOffset) < _cidr
                                    ? Colors.white
                                    : AppColors.secondary,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
            if (octetIndex < 3) const SizedBox(height: 6),
          ],
        ],
      ),
    );
  }

  Widget _buildDrill() {
    final correctCount = _drillSubmitted ? _countCorrectDrillAnswers() : 0;
    final score = ((correctCount / _kDrillQuestions.length) * 100).round();
    final passedDrill = score >= 80;

    return EditorialCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Graded Subnetting Drill',
                  style: AppTheme.serif(fontSize: 22, color: AppColors.slate),
                ),
              ),
              if (_drillSubmitted)
                TextButton(
                  onPressed: _resetDrill,
                  child: const Text('Try Again'),
                ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            'Answer all five everyday CIDR questions. Score 80% or higher (4 of 5) to pass.',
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
              message:
                  'You can check your answers here. Sign in to save your score.',
              actionLabel: 'Sign In',
              onAction: () {
                Navigator.of(context).popUntil((route) => route.isFirst);
                widget.onRequestSignIn();
              },
            ),
          ],
          const SizedBox(height: 16),
          for (var i = 0; i < _kDrillQuestions.length; i++) ...[
            _buildDrillQuestionCard(i, _kDrillQuestions[i]),
            const SizedBox(height: 12),
          ],
          if (_saveError != null) ...[
            EditorialBanner(message: _saveError!),
            const SizedBox(height: 12),
          ],
          if (_saveMessage != null) ...[
            EditorialBanner(isSuccess: passedDrill, message: _saveMessage!),
            const SizedBox(height: 12),
          ],
          if (_drillSubmitted)
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: AppColors.canvas,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: AppColors.borderStrong),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'DRILL RESULT',
                          style: AppTheme.body(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: AppColors.muted,
                            letterSpacing: 0.7,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '$correctCount / ${_kDrillQuestions.length} correct ($score%)',
                          style: AppTheme.serif(
                            fontSize: 20,
                            color: AppColors.slate,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (passedDrill)
                    StatusBadge.verified(label: 'Passed')
                  else
                    StatusBadge.amber(label: 'Keep Practicing'),
                ],
              ),
            )
          else
            FilledButton(
              onPressed: _saving ? null : _submitDrill,
              child: _saving
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : const Text('Submit Answers'),
            ),
        ],
      ),
    );
  }

  Widget _buildDrillQuestionCard(int index, _DrillQuestion q) {
    final userAnswer = _drillControllers[q.id]!.text.trim();
    final isCorrect = userAnswer == q.answer;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.canvas,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'QUESTION ${index + 1} OF ${_kDrillQuestions.length}',
                style: AppTheme.body(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                  color: AppColors.cobalt,
                  letterSpacing: 0.7,
                ),
              ),
              StatusBadge.neutral(label: q.cidrBlock, useMono: true),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            q.prompt,
            style: AppTheme.body(
              fontSize: 13.5,
              fontWeight: FontWeight.w600,
              color: AppColors.slate,
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _drillControllers[q.id],
            enabled: !_drillSubmitted,
            style: AppTheme.mono(fontSize: 14, color: AppColors.slate),
            decoration: InputDecoration(hintText: q.placeholder),
          ),
          if (_drillSubmitted) ...[
            const SizedBox(height: 10),
            EditorialBanner(
              isSuccess: isCorrect,
              message: isCorrect
                  ? 'Correct. ${q.explanation}'
                  : 'Correct answer: ${q.answer}. ${q.explanation}',
            ),
          ],
        ],
      ),
    );
  }
}

class _ResultCell extends StatelessWidget {
  const _ResultCell({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            label.toUpperCase(),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: AppTheme.body(
              fontSize: 10,
              fontWeight: FontWeight.w700,
              color: AppColors.subtle,
              letterSpacing: 0.6,
            ),
          ),
          const SizedBox(height: 6),
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text(
              value,
              style: AppTheme.mono(
                fontSize: 14.5,
                fontWeight: FontWeight.w600,
                color: AppColors.slate,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
