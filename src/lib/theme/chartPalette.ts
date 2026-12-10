/**
 * ApexCharts theme-aware palette aligned with the global Warm Amber / Rose / Espresso theme.
 */
export function getChartPalette(resolvedTheme: 'light' | 'dark') {
  const isDark = resolvedTheme === 'dark';

  return {
    colors: ['#e58025', '#b86e9f', '#7fba7a', '#edb66e', '#de612e'],
    gridColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(67, 44, 44, 0.1)',
    labelColor: isDark ? 'rgba(255, 255, 255, 0.56)' : 'rgba(36, 34, 32, 0.56)',
    tooltipTheme: resolvedTheme,
  };
}
