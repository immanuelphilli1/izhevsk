import { AVATAR_GRADIENT } from '../../components/ui/Avatar.jsx'

// Shared class strings and values for the event details page.

// Avatar tints from Figma "Avatar" (116:30).
export const TINTS = {
  cranberry: AVATAR_GRADIENT,
  blue: 'linear-gradient(135deg, rgb(118, 173, 255) 14.645%, rgb(5, 70, 166) 85.355%)',
  green: 'linear-gradient(135deg, rgb(153, 226, 144) 14.645%, rgb(45, 142, 33) 85.355%)',
  orange: 'linear-gradient(135deg, rgb(252, 202, 175) 14.645%, rgb(186, 85, 32) 85.355%)',
}

// Figma "Shadow/SM" (event cover) and "Shadow/MD" (map pin).
export const SHADOW_SM =
  'shadow-[0px_20px_80px_0px_rgba(0,0,0,0.06),0px_7px_29px_0px_rgba(0,0,0,0.05),0px_3px_14px_0px_rgba(0,0,0,0.04),0px_2px_7px_0px_rgba(0,0,0,0.03),0px_1px_3px_0px_rgba(0,0,0,0.02)]'
export const SHADOW_MD =
  'shadow-[0px_48px_80px_0px_rgba(0,0,0,0.06),0px_17.5px_29px_0px_rgba(0,0,0,0.05),0px_8px_14px_0px_rgba(0,0,0,0.04),0px_4.2px_7px_0px_rgba(0,0,0,0.03),0px_1.6px_3px_0px_rgba(0,0,0,0.02)]'

// Naked small button (Figma Button, Style = Naked, Size = Small).
export const NAKED_SM =
  'inline-flex shrink-0 items-center justify-center gap-[var(--space-4)] rounded-md px-[var(--inset-input-sm-x)] py-[var(--inset-input-sm-y)] button-sm cursor-pointer transition-colors hover:bg-component-button-light-bg'
