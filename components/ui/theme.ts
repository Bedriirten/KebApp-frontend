export const uiColors = {
  background: "#f8f4ea",
  backgroundWarm: "#f3ead9",
  surface: "#fffaf2",
  surfaceElevated: "#fffdf8",
  surfaceMuted: "#f7eddc",
  border: "#eadfca",
  borderStrong: "#dcc9ab",
  text: "#1f1f1f",
  textMuted: "#6b675f",
  textSoft: "#8a8175",
  primary: "#b7202d",
  primaryPressed: "#991b25",
  primaryDark: "#7d1420",
  primarySoft: "#f4d8d4",
  primarySoftText: "#8e1722",
  secondary: "#f3ead9",
  secondaryPressed: "#eadcc5",
  secondaryText: "#3f362c",
  danger: "#7f1d1d",
  dangerPressed: "#651616",
  dangerSoft: "#f6d7d4",
  white: "#ffffff",
  amber: "#d89422",
  amberSoft: "#f9e5b7",
  warningBg: "#f7dc76",
  warningText: "#5b4300",
  infoBg: "#c7ddff",
  infoText: "#123b74",
  successBg: "#bff3ce",
  successText: "#166534",
  errorBg: "#f7c4c4",
  errorText: "#7f1d1d",
  inputBackground: "#fffdf8",
  disabled: "#d8cfc1",
  shadow: "#3f2416",
} as const;

export const uiSpacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const uiRadius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 32,
  pill: 999,
} as const;

export const uiTypography = {
  title: {
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 34,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 24,
  },
  body: {
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  action: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
} as const;

export const uiShadows = {
  soft: {
    shadowColor: uiColors.shadow,
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 3,
  },
  lift: {
    shadowColor: uiColors.shadow,
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 22,
    elevation: 5,
  },
} as const;
