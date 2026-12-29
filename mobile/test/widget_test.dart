import 'package:flutter_test/flutter_test.dart';
import 'package:orioncampus/models/orion_models.dart';

void main() {
  test('UserProfile resolves displayName and flags properly', () {
    final profile = UserProfile.fromMap({
      'id': 'user-1',
      'email': 'student@example.com',
      'full_name': 'Amina Rahman',
      'role': 'student',
      'status': 'active',
      'created_at': '2026-01-15T10:00:00Z',
    });

    expect(profile.displayName, 'Amina Rahman');
    expect(profile.isAdmin, isFalse);
    expect(profile.isSuspended, isFalse);
  });
}
