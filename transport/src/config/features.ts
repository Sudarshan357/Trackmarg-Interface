/**
 * Central feature switch for rolling out the motion-enhanced landing experience.
 *
 * - `false` (default): keeps the existing login page (`AuthPage`) and all app routes
 *   100% untouched on `/` while allowing isolated testing at `/#/preview`.
 * - `true`: switches the signed-out entry route (`/`) to the motion-enhanced view,
 *   while login/signup remains reachable at `/#/login` (and `?mode=signup`).
 */
export const FEATURES: {
  enableMotionLanding: boolean;
} = {
  enableMotionLanding: true,
};
