import 'package:flutter/material.dart';
import 'package:flutter_markdown/flutter_markdown.dart';

import '../theme/app_theme.dart';

class EditorialCard extends StatelessWidget {
  const EditorialCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.borderColor = AppColors.border,
    this.backgroundColor = AppColors.surface,
    this.borderRadius = 12,
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color borderColor;
  final Color backgroundColor;
  final double borderRadius;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(borderRadius),
      side: BorderSide(color: borderColor, width: 1),
    );

    if (onTap == null) {
      return Material(
        color: backgroundColor,
        shape: shape,
        child: Padding(padding: padding, child: child),
      );
    }

    return Material(
      color: backgroundColor,
      shape: shape,
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(padding: padding, child: child),
      ),
    );
  }
}

class StatusBadge extends StatelessWidget {
  const StatusBadge({
    super.key,
    required this.label,
    required this.foreground,
    required this.background,
    required this.border,
    this.icon,
    this.useMono = false,
  });

  factory StatusBadge.verified({required String label, IconData? icon}) {
    return StatusBadge(
      label: label,
      foreground: AppColors.verified,
      background: AppColors.verifiedTint,
      border: AppColors.verifiedBorder,
      icon: icon,
    );
  }

  factory StatusBadge.amber({required String label, IconData? icon}) {
    return StatusBadge(
      label: label,
      foreground: AppColors.amber,
      background: AppColors.amberTint,
      border: AppColors.amberBorder,
      icon: icon,
    );
  }

  factory StatusBadge.cobalt({
    required String label,
    IconData? icon,
    bool useMono = false,
  }) {
    return StatusBadge(
      label: label,
      foreground: AppColors.cobalt,
      background: AppColors.cobaltTint,
      border: AppColors.cobaltBorder,
      icon: icon,
      useMono: useMono,
    );
  }

  factory StatusBadge.neutral({
    required String label,
    IconData? icon,
    bool useMono = false,
  }) {
    return StatusBadge(
      label: label,
      foreground: AppColors.secondary,
      background: AppColors.canvas,
      border: AppColors.border,
      icon: icon,
      useMono: useMono,
    );
  }

  final String label;
  final Color foreground;
  final Color background;
  final Color border;
  final IconData? icon;
  final bool useMono;

  @override
  Widget build(BuildContext context) {
    final textStyle = useMono
        ? AppTheme.mono(
            fontSize: 11,
            fontWeight: FontWeight.w500,
            color: foreground,
          )
        : AppTheme.body(
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: foreground,
          );

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: border, width: 1),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 13, color: foreground),
            const SizedBox(width: 4),
          ],
          Text(label, style: textStyle),
        ],
      ),
    );
  }
}

class EditorialBanner extends StatelessWidget {
  const EditorialBanner({
    super.key,
    required this.message,
    this.isSuccess = false,
    this.isInfo = false,
    this.actionLabel,
    this.onAction,
  });

  final String message;
  final bool isSuccess;
  final bool isInfo;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final Color bg;
    final Color border;
    final Color fg;
    final Color iconColor;
    final IconData icon;

    if (isSuccess) {
      bg = AppColors.verifiedTint;
      border = AppColors.verifiedBorder;
      fg = AppColors.verifiedText;
      iconColor = AppColors.verified;
      icon = Icons.check_circle_outline;
    } else if (isInfo) {
      bg = AppColors.cobaltTint;
      border = AppColors.cobaltBorder;
      fg = AppColors.cobalt;
      iconColor = AppColors.cobalt;
      icon = Icons.info_outline;
    } else {
      bg = AppColors.amberTint;
      border = AppColors.amberBorder;
      fg = AppColors.amberText;
      iconColor = AppColors.amber;
      icon = Icons.error_outline;
    }

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(13),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: border, width: 1),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.only(top: 1),
                child: Icon(icon, size: 18, color: iconColor),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  message,
                  style: AppTheme.body(fontSize: 13, height: 1.45, color: fg),
                ),
              ),
            ],
          ),
          if (actionLabel != null && onAction != null) ...[
            const SizedBox(height: 10),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton(
                onPressed: onAction,
                style: TextButton.styleFrom(
                  foregroundColor: AppColors.cobalt,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 6,
                  ),
                ),
                child: Text(actionLabel!),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class EditorialMarkdown extends StatelessWidget {
  const EditorialMarkdown({super.key, required this.data});

  final String data;

  @override
  Widget build(BuildContext context) {
    return MarkdownBody(
      data: data,
      selectable: true,
      styleSheet: MarkdownStyleSheet(
        h1: AppTheme.serif(fontSize: 24, height: 1.3, color: AppColors.slate),
        h1Padding: const EdgeInsets.only(top: 18, bottom: 8),
        h2: AppTheme.serif(fontSize: 21, height: 1.3, color: AppColors.slate),
        h2Padding: const EdgeInsets.only(top: 20, bottom: 8),
        h3: AppTheme.serif(fontSize: 18, height: 1.35, color: AppColors.slate),
        h3Padding: const EdgeInsets.only(top: 16, bottom: 6),
        p: AppTheme.body(fontSize: 15, height: 1.72, color: AppColors.body),
        pPadding: const EdgeInsets.only(bottom: 12),
        strong: AppTheme.body(
          fontSize: 15,
          fontWeight: FontWeight.w600,
          color: AppColors.slate,
          height: 1.72,
        ),
        em: AppTheme.body(
          fontSize: 15,
          color: AppColors.secondary,
          height: 1.72,
        ).copyWith(fontStyle: FontStyle.italic),
        listBullet: AppTheme.body(
          fontSize: 15,
          fontWeight: FontWeight.w600,
          color: AppColors.cobalt,
        ),
        blockSpacing: 10,
        listIndent: 22,
        blockquote: AppTheme.body(
          fontSize: 14,
          height: 1.6,
          color: AppColors.secondary,
        ),
        blockquotePadding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 12,
        ),
        blockquoteDecoration: const BoxDecoration(
          color: AppColors.cobaltTint,
          border: Border(
            left: BorderSide(color: AppColors.cobalt, width: 3),
          ),
          borderRadius: BorderRadius.only(
            topRight: Radius.circular(6),
            bottomRight: Radius.circular(6),
          ),
        ),
        code: AppTheme.mono(
          fontSize: 13,
          color: AppColors.slate,
        ).copyWith(backgroundColor: AppColors.dividerLight),
        codeblockPadding: const EdgeInsets.all(14),
        codeblockDecoration: BoxDecoration(
          color: AppColors.dividerLight,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: AppColors.border),
        ),
        tableHead: AppTheme.body(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: AppColors.muted,
        ),
        tableBody: AppTheme.body(
          fontSize: 13,
          height: 1.45,
          color: AppColors.body,
        ),
        tableBorder: TableBorder.all(color: AppColors.border, width: 1),
        tableHeadAlign: TextAlign.left,
        tableCellsPadding: const EdgeInsets.symmetric(
          horizontal: 10,
          vertical: 8,
        ),
        horizontalRuleDecoration: const BoxDecoration(
          border: Border(
            top: BorderSide(color: AppColors.border, width: 1),
          ),
        ),
      ),
    );
  }
}

class ErrorStateView extends StatelessWidget {
  const ErrorStateView({
    super.key,
    required this.title,
    required this.message,
    required this.onRetry,
  });

  final String title;
  final String message;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: EditorialCard(
          borderColor: AppColors.amberBorder,
          backgroundColor: AppColors.amberTint,
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.error_outline, color: AppColors.amber, size: 28),
              const SizedBox(height: 12),
              Text(
                title,
                textAlign: TextAlign.center,
                style: AppTheme.serif(fontSize: 20, color: AppColors.slate),
              ),
              const SizedBox(height: 8),
              Text(
                message,
                textAlign: TextAlign.center,
                style: AppTheme.body(
                  fontSize: 13,
                  height: 1.5,
                  color: AppColors.amberText,
                ),
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: 140,
                child: FilledButton(
                  onPressed: onRetry,
                  child: const Text('Try Again'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
