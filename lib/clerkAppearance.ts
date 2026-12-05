// Galaxy glam styling for Clerk's sign-in, sign-up and profile menu
// (uses Clerk Core 3 color names)
export const clerkAppearance = {
  variables: {
    colorPrimary: "#F2C94C",
    colorPrimaryForeground: "#140F2E",
    colorBackground: "#1d1640",
    colorForeground: "#ffffff",
    colorMutedForeground: "#cfc8ea",
    colorNeutral: "#ffffff",
    colorInput: "#2a2152",
    colorInputForeground: "#ffffff",
    colorDanger: "#F48FB1",
    colorShadow: "#000000",
    borderRadius: "0.9rem",
    fontFamily: "inherit",
  },
  elements: {
    card: "border border-glam-pink/40 shadow-[0_0_40px_rgba(244,143,177,0.25)]",
    headerTitle: "text-glam-pink",
    formButtonPrimary: "font-semibold",
    footerActionLink: "text-glam-pink hover:text-glam-pink/80",
    userButtonPopoverCard: "border border-glam-pink/40",
  },
};
