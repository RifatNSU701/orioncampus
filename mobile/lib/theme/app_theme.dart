import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  const AppColors._();

  static const Color canvas = Color(0xFFFAF9F6);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color border = Color(0xFFE2E8F0);
  static const Color borderStrong = Color(0xFFCBD5E1);
  static const Color dividerLight = Color(0xFFF1F5F9);

  static const Color cobalt = Color(0xFF1B3B8C);
  static const Color cobaltHover = Color(0xFF152E6E);
  static const Color cobaltTint = Color(0xFFEFF4FC);
  static const Color cobaltBorder = Color(0xFFDBEAFE);

  static const Color slate = Color(0xFF0F172A);
  static const Color body = Color(0xFF1E293B);
  static const Color secondary = Color(0xFF334155);
  static const Color muted = Color(0xFF475569);
  static const Color subtle = Color(0xFF64748B);
  static const Color placeholder = Color(0xFF94A3B8);

  static const Color verified = Color(0xFF15803D);
  static const Color verifiedText = Color(0xFF166534);
  static const Color verifiedTint = Color(0xFFF0FDF4);
  static const Color verifiedBorder = Color(0xFFBBF7D0);

  static const Color amber = Color(0xFFB45309);
  static const Color amberText = Color(0xFF92400E);
  static const Color amberTint = Color(0xFFFFFBEB);
  static const Color amberBorder = Color(0xFFFDE68A);
}

class AppTheme {
  const AppTheme._();

  static TextStyle serif({
    double fontSize = 24,
    FontWeight fontWeight = FontWeight.w600,
    Color color = AppColors.slate,
    double? height,
    double? letterSpacing,
  }) {
    return GoogleFonts.newsreader(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      height: height,
      letterSpacing: letterSpacing,
    );
  }

  static TextStyle body({
    double fontSize = 14,
    FontWeight fontWeight = FontWeight.w400,
    Color color = AppColors.body,
    double? height,
    double? letterSpacing,
  }) {
    return GoogleFonts.inter(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      height: height,
      letterSpacing: letterSpacing,
    );
  }

  static TextStyle mono({
    double fontSize = 12,
    FontWeight fontWeight = FontWeight.w500,
    Color color = AppColors.slate,
    double? height,
  }) {
    return GoogleFonts.jetBrainsMono(
      fontSize: fontSize,
      fontWeight: fontWeight,
      color: color,
      height: height,
    );
  }

  static ThemeData get lightTheme {
    final baseTextTheme = GoogleFonts.interTextTheme();
    final colorScheme = ColorScheme.fromSeed(
      seedColor: AppColors.cobalt,
      brightness: Brightness.light,
      primary: AppColors.cobalt,
      onPrimary: Colors.white,
      secondary: AppColors.secondary,
      onSecondary: Colors.white,
      surface: AppColors.surface,
      onSurface: AppColors.slate,
      error: AppColors.amber,
      onError: Colors.white,
      outline: AppColors.borderStrong,
      outlineVariant: AppColors.border,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: AppColors.canvas,
      canvasColor: AppColors.canvas,
      dividerColor: AppColors.border,
      textTheme: baseTextTheme.copyWith(
        displayLarge: serif(fontSize: 34, height: 1.15, letterSpacing: -0.5),
        displayMedium: serif(fontSize: 28, height: 1.2, letterSpacing: -0.4),
        headlineMedium: serif(fontSize: 24, height: 1.25, letterSpacing: -0.3),
        headlineSmall: serif(fontSize: 20, height: 1.3),
        titleLarge: serif(fontSize: 18, height: 1.3),
        titleMedium: body(
          fontSize: 15,
          fontWeight: FontWeight.w600,
          color: AppColors.slate,
        ),
        titleSmall: body(
          fontSize: 13,
          fontWeight: FontWeight.w600,
          color: AppColors.slate,
        ),
        bodyLarge: body(fontSize: 15, height: 1.6, color: AppColors.body),
        bodyMedium: body(fontSize: 14, height: 1.55, color: AppColors.secondary),
        bodySmall: body(fontSize: 12, height: 1.45, color: AppColors.muted),
        labelLarge: body(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: AppColors.slate,
        ),
        labelSmall: body(
          fontSize: 11,
          fontWeight: FontWeight.w600,
          color: AppColors.muted,
          letterSpacing: 0.6,
        ),
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.surface,
        foregroundColor: AppColors.slate,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: serif(fontSize: 20, color: AppColors.slate),
        shape: const Border(
          bottom: BorderSide(color: AppColors.border, width: 1),
        ),
      ),
      cardTheme: CardThemeData(
        color: AppColors.surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: const BorderSide(color: AppColors.border, width: 1),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.surface,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 13,
        ),
        hintStyle: body(fontSize: 14, color: AppColors.placeholder),
        labelStyle: body(
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: AppColors.slate,
        ),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: AppColors.borderStrong),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: AppColors.borderStrong),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: AppColors.cobalt, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: AppColors.amber, width: 1.5),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: AppColors.amber, width: 1.5),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.cobalt,
          foregroundColor: Colors.white,
          disabledBackgroundColor: AppColors.cobalt.withValues(alpha: 0.55),
          disabledForegroundColor: Colors.white,
          elevation: 0,
          minimumSize: const Size.fromHeight(46),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          textStyle: body(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: Colors.white,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          backgroundColor: AppColors.surface,
          foregroundColor: AppColors.slate,
          elevation: 0,
          minimumSize: const Size.fromHeight(46),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
          side: const BorderSide(color: AppColors.borderStrong),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          textStyle: body(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: AppColors.slate,
          ),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.cobalt,
          textStyle: body(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: AppColors.cobalt,
          ),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: AppColors.surface,
        elevation: 0,
        height: 68,
        indicatorColor: AppColors.cobaltTint,
        surfaceTintColor: Colors.transparent,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final isSelected = states.contains(WidgetState.selected);
          return body(
            fontSize: 12,
            fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
            color: isSelected ? AppColors.cobalt : AppColors.muted,
          );
        }),
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final isSelected = states.contains(WidgetState.selected);
          return IconThemeData(
            color: isSelected ? AppColors.cobalt : AppColors.muted,
            size: 22,
          );
        }),
      ),
      progressIndicatorTheme: const ProgressIndicatorThemeData(
        color: AppColors.cobalt,
        linearTrackColor: AppColors.border,
      ),
      sliderTheme: SliderThemeData(
        activeTrackColor: AppColors.cobalt,
        inactiveTrackColor: AppColors.border,
        thumbColor: AppColors.cobalt,
        overlayColor: AppColors.cobalt.withValues(alpha: 0.12),
        trackHeight: 4,
      ),
      dividerTheme: const DividerThemeData(
        color: AppColors.border,
        thickness: 1,
        space: 1,
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: AppColors.slate,
        contentTextStyle: body(fontSize: 13, color: Colors.white),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
    );
  }
}
