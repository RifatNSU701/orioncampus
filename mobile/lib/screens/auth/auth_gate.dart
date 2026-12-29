import 'dart:async';

import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../services/orion_repository.dart';
import '../../theme/app_theme.dart';
import '../main_shell.dart';
import 'login_screen.dart';
import 'reset_password_screen.dart';

class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  final _repository = OrionRepository();
  StreamSubscription<AuthState>? _authSubscription;

  Session? _session;
  bool _checkingProfile = false;
  bool _guestMode = false;
  bool _showResetPassword = false;
  String? _statusMessage;

  @override
  void initState() {
    super.initState();
    _session = Supabase.instance.client.auth.currentSession;
    if (_session != null) {
      unawaited(_verifyActiveProfile(_session!));
    }

    _authSubscription = Supabase.instance.client.auth.onAuthStateChange.listen((
      data,
    ) {
      if (!mounted) return;
      final event = data.event;
      final session = data.session;

      if (event == AuthChangeEvent.passwordRecovery && session != null) {
        setState(() {
          _session = session;
          _showResetPassword = true;
          _guestMode = false;
          _statusMessage = null;
        });
        return;
      }

      if (event == AuthChangeEvent.signedOut) {
        setState(() {
          _session = null;
          _checkingProfile = false;
          _showResetPassword = false;
        });
        return;
      }

      setState(() {
        _session = session;
        if (session != null) {
          _guestMode = false;
        }
      });

      if (session != null && event == AuthChangeEvent.signedIn) {
        unawaited(_verifyActiveProfile(session));
      }
    });
  }

  Future<void> _verifyActiveProfile(Session session) async {
    setState(() {
      _checkingProfile = true;
    });

    try {
      final profile = await _repository.fetchProfile(session.user.id);
      if (profile != null && profile.isSuspended) {
        await Supabase.instance.client.auth.signOut();
        if (!mounted) return;
        setState(() {
          _session = null;
          _guestMode = false;
          _showResetPassword = false;
          _statusMessage =
              'Your account has been suspended by an administrator.';
        });
        return;
      }

      unawaited(_repository.touchLastActive(session.user.id).catchError((_) {}));
      if (!mounted) return;
      setState(() {
        _statusMessage = null;
      });
    } catch (_) {
      // Allow navigation if profile check encounters a transient network issue.
    } finally {
      if (mounted) {
        setState(() {
          _checkingProfile = false;
        });
      }
    }
  }

  @override
  void dispose() {
    _authSubscription?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_showResetPassword && _session != null) {
      return ResetPasswordScreen(
        onComplete: () {
          setState(() {
            _showResetPassword = false;
          });
        },
      );
    }

    if (_checkingProfile) {
      return Scaffold(
        backgroundColor: AppColors.canvas,
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const SizedBox(
                width: 28,
                height: 28,
                child: CircularProgressIndicator(strokeWidth: 2.5),
              ),
              const SizedBox(height: 16),
              Text(
                'Checking your account...',
                style: AppTheme.body(fontSize: 14, color: AppColors.muted),
              ),
            ],
          ),
        ),
      );
    }

    if (_session != null || _guestMode) {
      return MainShell(
        isGuest: _session == null,
        onRequestSignIn: () {
          setState(() {
            _guestMode = false;
            _statusMessage = null;
          });
        },
      );
    }

    return LoginScreen(
      initialMessage: _statusMessage,
      onContinueAsGuest: () {
        setState(() {
          _guestMode = true;
          _statusMessage = null;
        });
      },
      onAuthenticated: () {
        setState(() {
          _session = Supabase.instance.client.auth.currentSession;
          _guestMode = false;
          _statusMessage = null;
        });
      },
    );
  }
}
