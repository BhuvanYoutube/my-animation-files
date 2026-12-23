import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneSwitch} from './scenes';
import {CUES, SCENES, TOTAL_FRAMES} from './timeline';

const SPEAKER_COLOR: Record<string, string> = {
  Narrator: '#f2c14e',
  Juliane: '#7fe3b0',
  Mother: '#f5a8c8',
  Pilot: '#8fc7f2',
  'Rescue worker': '#f0a25e',
};

// Module-level so the camera prop reference never changes between frames.
const CAMERA = {fov: 45, position: [0, 1.8, 7] as [number, number, number]};

const FONT = 'Segoe UI, Arial, sans-serif';

export const Main: React.FC = () => {
  const frame = useCurrentFrame();

  const scene =
    SCENES.find((s) => frame >= s.start && frame < s.end) ?? SCENES[SCENES.length - 1];
  const local = frame - scene.start;
  const len = scene.end - scene.start;
  const cue = CUES.find((c) => frame >= c.start && frame < c.start + c.dur);

  // Crossfades: in at every scene start, out at every scene end, out at the very end.
  let fade = local < 10 ? 1 - local / 10 : 0;
  if (scene.n < 5 && local > len - 8) fade = Math.max(fade, (local - (len - 8)) / 8);
  if (frame > TOTAL_FRAMES - 14) fade = Math.max(fade, (frame - (TOTAL_FRAMES - 14)) / 14);

  const endOp = interpolate(frame, [TOTAL_FRAMES - 95, TOTAL_FRAMES - 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <ThreeCanvas width={1280} height={720} dpr={1} camera={CAMERA}>
        <SceneSwitch n={scene.n} frame={frame} local={local} len={len} />
      </ThreeCanvas>

      {local < 110 && (
        <div
          style={{
            position: 'absolute',
            top: 30,
            left: 34,
            background: 'rgba(8,9,14,0.6)',
            color: '#efe7d6',
            padding: '10px 18px',
            borderRadius: 8,
            fontSize: 22,
            letterSpacing: 4,
            fontWeight: 600,
            fontFamily: FONT,
          }}
        >
          {`SCENE ${scene.n} · ${scene.title}`}
        </div>
      )}

      {cue && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 36,
            transform: 'translateX(-50%)',
            maxWidth: 960,
            background: 'rgba(8,9,14,0.66)',
            borderRadius: 12,
            padding: '14px 26px',
            textAlign: 'center',
            fontFamily: FONT,
          }}
        >
          <div
            style={{
              color: SPEAKER_COLOR[cue.who] ?? '#fff',
              fontSize: 20,
              letterSpacing: 3,
              fontWeight: 700,
              marginBottom: 6,
            }}
          >
            {cue.who.toUpperCase()}
          </div>
          <div style={{color: '#fff', fontSize: 30, lineHeight: 1.35, textShadow: '0 2px 6px rgba(0,0,0,0.8)'}}>
            {cue.text}
          </div>
        </div>
      )}

      {endOp > 0 && (
        <AbsoluteFill style={{opacity: endOp}}>
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              width: '100%',
              transform: 'translateY(-50%)',
              textAlign: 'center',
              fontFamily: 'Georgia, serif',
              fontSize: 96,
              color: '#f7f0e1',
              letterSpacing: 10,
              textShadow: '0 4px 20px rgba(0,0,0,0.9)',
            }}
          >
            THE END
          </div>
        </AbsoluteFill>
      )}

      {fade > 0 && <AbsoluteFill style={{backgroundColor: '#000', opacity: Math.min(1, fade)}} />}
    </AbsoluteFill>
  );
};
