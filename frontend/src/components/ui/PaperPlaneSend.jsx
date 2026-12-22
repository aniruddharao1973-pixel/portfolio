import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';

/**
 * Generates a graceful looping cubic Bezier flight path strictly INSIDE the
 * enquiry card's local coordinate space (0..boxW, 0..boxH):
 * starts at the folded letter center, arcs up-right, sweeps across the upper
 * card to the left, and glides smoothly into the Send Enquiry button.
 */
function buildInBoxFlightPath(boxW, boxH, start, target) {
  const padX = Math.min(44, boxW * 0.09);
  const padTop = Math.min(46, boxH * 0.12);

  const clampX = (x) => Math.max(padX, Math.min(boxW - padX, x));
  const clampY = (y) => Math.max(padTop, Math.min(boxH - 22, y));

  const sx = clampX(start.x);
  const sy = clampY(start.y);
  const tx = clampX(target.x);
  const ty = clampY(target.y);

  // Waypoint 1: lift up & right inside the card
  const p1x = clampX(boxW * 0.82);
  const p1y = clampY(boxH * 0.18);

  // Waypoint 2: sweep gracefully across the top-left of the card
  const p2x = clampX(boxW * 0.18);
  const p2y = clampY(boxH * 0.30);

  // Waypoint 3: swoop downward-right toward the Send button
  const p3x = clampX(Math.min(tx - 70, boxW * 0.48));
  const p3y = clampY(Math.min(ty - 12, boxH * 0.78));

  return [
    `M ${sx.toFixed(1)} ${sy.toFixed(1)}`,
    `C ${(sx + boxW * 0.18).toFixed(1)} ${(sy - boxH * 0.18).toFixed(1)}, ${clampX(p1x + 12).toFixed(1)} ${(p1y + boxH * 0.12).toFixed(1)}, ${p1x.toFixed(1)} ${p1y.toFixed(1)}`,
    `C ${clampX(p1x - boxW * 0.12).toFixed(1)} ${clampY(p1y - boxH * 0.14).toFixed(1)}, ${clampX(p2x + boxW * 0.14).toFixed(1)} ${clampY(p2y - boxH * 0.18).toFixed(1)}, ${p2x.toFixed(1)} ${p2y.toFixed(1)}`,
    `C ${clampX(p2x - boxW * 0.08).toFixed(1)} ${clampY(p2y + boxH * 0.28).toFixed(1)}, ${clampX(p3x - boxW * 0.14).toFixed(1)} ${clampY(p3y + 10).toFixed(1)}, ${p3x.toFixed(1)} ${p3y.toFixed(1)}`,
    `C ${clampX(p3x + boxW * 0.14).toFixed(1)} ${clampY(p3y - 6).toFixed(1)}, ${clampX(tx - 38).toFixed(1)} ${clampY(ty - 4).toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`,
  ].join(' ');
}

/**
 * Crisp white origami paper airplane SVG with shaded inner crease.
 * Nose points right (+X axis) so atan2 tangent rotation aligns naturally.
 */
export function OrigamiPaperPlane({ size = 76, className = '' }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.62)}
      viewBox="0 0 120 74"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible drop-shadow-[0_12px_20px_rgba(0,113,227,0.22)] ${className}`}
    >
      {/* Upper wing */}
      <path
        d="M116 37L8 7L26 35L116 37Z"
        fill="#FFFFFF"
        stroke="#D2D6DC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Subtle stationery lines on upper wing */}
      <path
        d="M20 15L94 34"
        stroke="#CBD5E1"
        strokeWidth="0.95"
        strokeDasharray="3 3"
      />
      {/* Inner shadow fold */}
      <path d="M116 37L26 35L19 48L116 37Z" fill="#E2E8F0" />
      <path d="M116 37L19 48L29 43L116 37Z" fill="#CBD5E1" />
      {/* Lower wing */}
      <path
        d="M116 37L12 67L29 43L116 37Z"
        fill="#F8FAFC"
        stroke="#D2D6DC"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Center ridge highlight */}
      <path
        d="M116 37L26 35"
        stroke="#0071E3"
        strokeOpacity="0.4"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * In-card stationery folding stage.
 * Stays strictly inside the upper area of the enquiry card, folding the message
 * into an origami paper plane before launching it inside the card toward the Send button.
 */
export function PaperFoldStage({ stageRef, name, subject, message, phase }) {
  const isFlying = phase === 'flying';

  return (
    <div
      ref={stageRef}
      className="paper-stage-surface relative flex flex-col items-center justify-center min-h-[300px] sm:min-h-[340px] px-4 py-8 text-center"
    >
      <div className="relative w-full max-w-[290px] h-[196px] flex items-center justify-center paper-perspective">
        {/* Stationery note folding into envelope */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.94 }}
          animate={
            isFlying
              ? { opacity: 0, scale: 0.45, y: -8 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full h-[176px] rounded-[18px] bg-white border border-black/[0.08] shadow-[0_18px_42px_rgba(15,23,42,0.10)] overflow-hidden"
        >
          {/* Dashed stationery inner border */}
          <div className="absolute inset-2.5 rounded-[12px] border border-dashed border-black/[0.09] pointer-events-none" />

          {/* Animated top origami flap folding down */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -165 }}
            transition={{ duration: 0.46, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
            style={{ transformOrigin: 'top center' }}
            className="paper-flap pointer-events-none absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-[#F8FAFC] to-[#EEF2F7] border-b border-black/[0.06] z-20"
          />

          {/* Air mail header & message preview */}
          <div className="relative z-10 px-5 pt-5 pb-4 text-left space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-cobalt font-semibold">
                Direct Enquiry
              </span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] font-mono text-cobalt border border-blue-200/70">
                AIR MAIL
              </span>
            </div>

            {(name || subject) && (
              <p className="text-xs font-semibold text-ink truncate">
                {subject || `Message from ${name}`}
              </p>
            )}

            <p className="font-mono text-[11.5px] leading-relaxed text-muted line-clamp-3">
              {message || 'Preparing your enquiry for dispatch...'}
            </p>
          </div>
        </motion.div>

        {/* Poised Origami Paper Airplane emerging as the letter folds */}
        <motion.div
          initial={{ opacity: 0, scale: 0.55, rotate: -18, y: 10 }}
          animate={
            isFlying
              ? { opacity: 0, scale: 0.85 }
              : { opacity: 1, scale: 1, rotate: -10, y: -4 }
          }
          transition={{ duration: isFlying ? 0.12 : 0.34, delay: isFlying ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
        >
          <OrigamiPaperPlane size={80} />
        </motion.div>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="mt-3 text-sm font-medium text-muted"
      >
        {isFlying ? 'Flying to dispatch...' : 'Folding your message...'}
      </motion.p>
    </div>
  );
}

/**
 * Contained in-card SVG flight layer (`absolute inset-0` inside the enquiry card).
 * The paper plane flies strictly inside the box along a sweeping loop and lands
 * directly on the Send Enquiry button, triggering the Sending -> Sent transition.
 */
export function PaperPlaneInBoxFlight({ flightBox, onLanded }) {
  const prefersReducedMotion = useReducedMotion();
  const pathRef = useRef(null);
  const onLandedRef = useRef(onLanded);
  onLandedRef.current = onLanded;

  const [frame, setFrame] = useState({
    x: flightBox?.start?.x || 0,
    y: flightBox?.start?.y || 0,
    angle: -16,
    scale: 1,
    opacity: 0,
    totalLen: 1,
    dist: 0,
    trailOpacity: 0,
  });

  const pathD = useMemo(() => {
    if (!flightBox) return '';
    return buildInBoxFlightPath(
      flightBox.width,
      flightBox.height,
      flightBox.start,
      flightBox.target
    );
  }, [flightBox]);

  useEffect(() => {
    if (!pathD) return undefined;

    if (prefersReducedMotion) {
      const id = window.setTimeout(() => onLandedRef.current?.(), 150);
      return () => window.clearTimeout(id);
    }

    const svgPath = pathRef.current;
    if (!svgPath) return undefined;

    const totalLen = svgPath.getTotalLength() || 1;
    const duration = 1450;
    let rafId = 0;
    let startTime = 0;

    // Smooth ease-in-out for natural lift, sweeping glide, and gentle arrival at the button
    const easeInOut = (t) =>
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const raw = Math.min((now - startTime) / duration, 1);
      const t = Math.min(Math.max(easeInOut(raw), 0), 1);

      const dist = t * totalLen;
      const pt = svgPath.getPointAtLength(dist);
      const prev = svgPath.getPointAtLength(Math.max(0, dist - 5));
      const angle = (Math.atan2(pt.y - prev.y, pt.x - prev.x) * 180) / Math.PI;

      // Shrink gently as it arrives into the Send button
      const scale =
        raw < 0.12
          ? 0.9 + (raw / 0.12) * 0.12
          : raw > 0.78
            ? 1.02 - ((raw - 0.78) / 0.22) * 0.62
            : 1.02;

      const opacity = raw > 0.88 ? Math.max(0, 1 - (raw - 0.88) / 0.12) : 1;
      const trailOpacity = raw > 0.76 ? Math.max(0, 1 - (raw - 0.76) / 0.24) : 0.92;

      setFrame({
        x: pt.x,
        y: pt.y,
        angle,
        scale,
        opacity,
        totalLen,
        dist,
        trailOpacity,
      });

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onLandedRef.current?.();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [pathD, prefersReducedMotion]);

  if (!pathD || !flightBox) return null;

  const ribbonLen = Math.min(frame.dist, frame.totalLen * 0.38);
  const dashOffset = frame.totalLen - frame.dist;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        width={flightBox.width}
        height={flightBox.height}
        viewBox={`0 0 ${flightBox.width} ${flightBox.height}`}
        className="w-full h-full"
      >
        <defs>
          <filter id="inBoxTrailGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="inBoxTrailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#0071E3" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Reference geometry path */}
        <path ref={pathRef} d={pathD} fill="none" stroke="none" />

        {/* Glowing sky-blue ribbon locked behind the plane */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#inBoxTrailGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          filter="url(#inBoxTrailGlow)"
          strokeDasharray={`${ribbonLen.toFixed(1)} ${(frame.totalLen * 2).toFixed(1)}`}
          strokeDashoffset={(dashOffset - frame.totalLen + ribbonLen).toFixed(1)}
          style={{ opacity: frame.dist > 4 ? frame.trailOpacity : 0 }}
        />

        {/* Crisp inner dashed trail */}
        <path
          d={pathD}
          fill="none"
          stroke="#60A5FA"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="5 6"
          strokeDashoffset={Math.max(0, frame.totalLen - frame.dist)}
          style={{
            opacity: frame.dist > 6 ? frame.trailOpacity * 0.45 : 0,
          }}
        />
      </svg>

      {/* Flying Origami Paper Airplane (stays strictly inside the card) */}
      <div
        className="absolute left-0 top-0 will-change-transform"
        style={{
          transform: `translate3d(${frame.x}px, ${frame.y}px, 0) translate(-50%, -50%) rotate(${frame.angle}deg) scale(${frame.scale})`,
          opacity: frame.opacity,
        }}
      >
        <OrigamiPaperPlane size={72} />
      </div>
    </div>
  );
}

/**
 * Send Enquiry button anchored at the bottom of the card.
 * Transitions smoothly: "Send Enquiry" -> "Sending..." -> "Sent ✓" (with landing pulse).
 */
export function PaperPlaneActionButton({
  status = 'idle',
  idleLabel = 'Send Enquiry',
  buttonRef,
  pulseKey = 0,
  disabled = false,
}) {
  const isSending = status === 'sending';
  const isSent = status === 'sent';

  return (
    <div className="relative inline-flex">
      {/* Soft arrival glow when the paper plane reaches the button */}
      <AnimatePresence>
        {isSent && (
          <motion.span
            key={pulseKey}
            initial={{ opacity: 0.75, scale: 0.78 }}
            animate={{ opacity: 0, scale: 1.38 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="pointer-events-none absolute -inset-1 rounded-full bg-emerald/45 blur-md"
          />
        )}
      </AnimatePresence>

      <motion.button
        ref={buttonRef}
        type="submit"
        disabled={disabled || isSending || isSent}
        whileTap={status === 'idle' ? { scale: 0.97 } : undefined}
        className={`paper-send-btn group relative inline-flex items-center justify-center gap-2.5 min-w-[156px] px-6 py-2.5 rounded-full text-sm font-medium text-white shadow-sm transition-colors duration-250 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-default ${
          isSent
            ? 'bg-emerald focus:ring-emerald'
            : 'bg-cobalt hover:bg-cobaltHover focus:ring-cobalt'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isSending ? (
            <motion.span
              key="sending"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="inline-flex items-center gap-2"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending...</span>
            </motion.span>
          ) : isSent ? (
            <motion.span
              key="sent"
              initial={{ opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className="inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Sent</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="inline-flex items-center gap-2"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="paper-send-icon w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:-rotate-6"
                aria-hidden="true"
              >
                <path
                  d="M21.5 3.5L10.2 14.8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M21.5 3.5L14.3 21.5L10.2 14.8L3.5 10.7L21.5 3.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{idleLabel}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
