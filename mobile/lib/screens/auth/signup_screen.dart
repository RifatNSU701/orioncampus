import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../../config/supabase_config.dart';
import '../../theme/app_theme.dart';
import '../../widgets/editorial_components.dart';

class SignupScreen extends StatefulWidget {
  const SignupScreen({super.key});

  @override
  State<SignupScreen> createState() => _SignupScreenState();
}

class _SignupScreenState extends State<SignupScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmController = TextEditingController();

  bool _loading = false;
  bool _googleLoading = false;
  bool _obscurePassword = true;
  String? _errorMessage;
  String? _confirmationEmail;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmController.dispose();
    super.dispose();
  }

  Future<void> _handleSignUp() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _loading = true;
      _errorMessage = null;
    });

    final fullName = _nameController.text.trim();
    final email = _emailController.text.trim();
    final password = _passwordController.text;

    try {
      final response = await Supabase.instance.client.auth.signUp(
        email: email,
        password: password,
        data: {'full_name': fullName},
        emailRedirectTo: SupabaseConfig.redirectUrl,
      );

      if (!mounted) return;
      if (response.session != null) {
        Navigator.of(context).pop();
        return;
      }

      setState(() {
        _confirmationEmail = email;
      });
    } on AuthException catch (error) {
      if (!mounted) return;
      final lower = error.message.toLowerCase();
      if (lower.contains('already registered') || lower.contains('exists')) {
        setState(() {
          _errorMessage =
              'An account with this email already exists. Try signing in instead.';
        });
      } else {
        setState(() {
          _errorMessage = error.message;
        });
      }
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _errorMessage =
            'Could not create your account right now. Please try again.';
      });
    } finally {
      if (mounted) {
        setState(() {
          _loading = false;
        });
      }
    }
  }

  Future<void> _signInWithGoogle() async {
    setState(() {
      _googleLoading = true;
      _errorMessage = null;
    });

    try {
      final launched = await Supabase.instance.client.auth.signInWithOAuth(
        OAuthProvider.google,
        redirectTo: SupabaseConfig.redirectUrl,
      );
      if (!launched && mounted) {
        setState(() {
          _errorMessage = 'Could not open Google sign-in. Please try again.';
        });
      }
    } on AuthException catch (error) {
      if (!mounted) return;
      setState(() {
        _errorMessage = error.message;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _errorMessage = 'Could not start Google sign-in right now.';
      });
    } finally {
      if (mounted) {
        setState(() {
          _googleLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final busy = _loading || _googleLoading;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      appBar: AppBar(title: const Text('Create Account')),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: EditorialCard(
                padding: const EdgeInsets.all(24),
                child: _confirmationEmail != null
                    ? Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Center(
                            child: Container(
                              width: 48,
                              height: 48,
                              decoration: BoxDecoration(
                                color: AppColors.verifiedTint,
                                shape: BoxShape.circle,
                                border: Border.all(
                                  color: AppColors.verifiedBorder,
                                ),
                              ),
                              child: const Icon(
                                Icons.check_circle_outline,
                                color: AppColors.verified,
                                size: 24,
                              ),
                            ),
                          ),
                          const SizedBox(height: 18),
                          Text(
                            'Check your inbox',
                            textAlign: TextAlign.center,
                            style: AppTheme.serif(
                              fontSize: 25,
                              color: AppColors.slate,
                            ),
                          ),
                          const SizedBox(height: 10),
                          Text(
                            'We sent a confirmation link to $_confirmationEmail. Open it to finish activating your account.',
                            textAlign: TextAlign.center,
                            style: AppTheme.body(
                              fontSize: 13.5,
                              height: 1.55,
                              color: AppColors.muted,
                            ),
                          ),
                          const SizedBox(height: 22),
                          FilledButton(
                            onPressed: () => Navigator.of(context).pop(),
                            child: const Text('Back to Sign In'),
                          ),
                        ],
                      )
                    : Form(
                        key: _formKey,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Center(
                              child: Image.asset(
                                'assets/images/logo.png',
                                height: 46,
                                fit: BoxFit.contain,
                                semanticLabel: 'OrionCampus logo',
                              ),
                            ),
                            const SizedBox(height: 16),
                            Text(
                              'Create your account',
                              textAlign: TextAlign.center,
                              style: AppTheme.serif(
                                fontSize: 26,
                                color: AppColors.slate,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Save your course progress, lab scores, and reading history.',
                              textAlign: TextAlign.center,
                              style: AppTheme.body(
                                fontSize: 13.5,
                                height: 1.5,
                                color: AppColors.muted,
                              ),
                            ),
                            if (_errorMessage != null) ...[
                              const SizedBox(height: 16),
                              EditorialBanner(message: _errorMessage!),
                            ],
                            const SizedBox(height: 20),
                            OutlinedButton.icon(
                              onPressed: busy ? null : _signInWithGoogle,
                              icon: _googleLoading
                                  ? const SizedBox(
                                      width: 16,
                                      height: 16,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                      ),
                                    )
                                  : const Icon(Icons.login, size: 18),
                              label: const Text('Continue with Google'),
                            ),
                            const SizedBox(height: 16),
                            Row(
                              children: [
                                const Expanded(child: Divider()),
                                Padding(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 12,
                                  ),
                                  child: Text(
                                    'OR WITH EMAIL',
                                    style: AppTheme.body(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.subtle,
                                      letterSpacing: 0.7,
                                    ),
                                  ),
                                ),
                                const Expanded(child: Divider()),
                              ],
                            ),
                            const SizedBox(height: 16),
                            Text(
                              'Full name',
                              style: AppTheme.body(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: AppColors.slate,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextFormField(
                              controller: _nameController,
                              textCapitalization: TextCapitalization.words,
                              textInputAction: TextInputAction.next,
                              decoration: const InputDecoration(
                                hintText: 'Amina Rahman',
                              ),
                              validator: (value) {
                                if (value == null || value.trim().isEmpty) {
                                  return 'Please enter your full name.';
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            Text(
                              'Email address',
                              style: AppTheme.body(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: AppColors.slate,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextFormField(
                              controller: _emailController,
                              keyboardType: TextInputType.emailAddress,
                              textInputAction: TextInputAction.next,
                              decoration: const InputDecoration(
                                hintText: 'you@example.com',
                              ),
                              validator: (value) {
                                final trimmed = value?.trim() ?? '';
                                if (trimmed.isEmpty) {
                                  return 'Please enter your email address.';
                                }
                                if (!trimmed.contains('@') ||
                                    !trimmed.contains('.')) {
                                  return 'Please enter a valid email address.';
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            Text(
                              'Password',
                              style: AppTheme.body(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: AppColors.slate,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextFormField(
                              controller: _passwordController,
                              obscureText: _obscurePassword,
                              textInputAction: TextInputAction.next,
                              decoration: InputDecoration(
                                hintText: 'At least 8 characters',
                                suffixIcon: IconButton(
                                  onPressed: () {
                                    setState(() {
                                      _obscurePassword = !_obscurePassword;
                                    });
                                  },
                                  icon: Icon(
                                    _obscurePassword
                                        ? Icons.visibility_outlined
                                        : Icons.visibility_off_outlined,
                                    size: 19,
                                    color: AppColors.muted,
                                  ),
                                ),
                              ),
                              validator: (value) {
                                if (value == null || value.length < 8) {
                                  return 'Password must be at least 8 characters long.';
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            Text(
                              'Confirm password',
                              style: AppTheme.body(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: AppColors.slate,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextFormField(
                              controller: _confirmController,
                              obscureText: _obscurePassword,
                              textInputAction: TextInputAction.done,
                              onFieldSubmitted: (_) {
                                if (!busy) _handleSignUp();
                              },
                              decoration: const InputDecoration(
                                hintText: 'Re-enter your password',
                              ),
                              validator: (value) {
                                if (value != _passwordController.text) {
                                  return 'Passwords do not match.';
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 20),
                            FilledButton(
                              onPressed: busy ? null : _handleSignUp,
                              child: _loading
                                  ? const SizedBox(
                                      width: 18,
                                      height: 18,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                        color: Colors.white,
                                      ),
                                    )
                                  : const Text('Create Account'),
                            ),
                            const SizedBox(height: 14),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(
                                  'Already have an account? ',
                                  style: AppTheme.body(
                                    fontSize: 13,
                                    color: AppColors.muted,
                                  ),
                                ),
                                GestureDetector(
                                  onTap: busy
                                      ? null
                                      : () => Navigator.of(context).pop(),
                                  child: Text(
                                    'Sign in',
                                    style: AppTheme.body(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.cobalt,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
